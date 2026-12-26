'use strict';

const fs = require('fs');
const path = require('path');
const { sanitizeRecipes } = require('./recipes');

const JOB_CONCURRENCY_OPTIONS = [1, 2, 3];
const SOUND_LEVEL_OPTIONS = ['off', 'quiet', 'normal', 'loud'];
const FOLDER_KEYS = ['outputDir', 'lastOutputDir', 'updateFolder'];
const SHORT_TEXT_KEYS = ['theme', 'legalAcceptedVersion', 'legalAcceptedAppVersion', 'legalAcceptedAt'];
const MAX_PATH_LENGTH = 32767; // the longest path Windows accepts

function normalizeJobConcurrency(value) {
  const count = Number(value);
  return JOB_CONCURRENCY_OPTIONS.includes(count) ? count : 2;
}

function normalizeSoundLevel(value) {
  return SOUND_LEVEL_OPTIONS.includes(value) ? value : 'normal';
}

class Store {
  constructor(app) {
    this.app = app;
    this.directory = app.getPath('userData');
    this.settingsPath = path.join(this.directory, 'settings.json');
    this.historyPath = path.join(this.directory, 'history.json');
    this.queuePath = path.join(this.directory, 'queue.json');
    fs.mkdirSync(this.directory, { recursive: true });
    this.settings = this.loadSettings();
    this.history = this.loadHistory();
  }

  defaultUpdateFolder() {
    return path.join(this.app.getPath('downloads'), 'OmniForge Updates');
  }

  defaults() {
    return {
      outputDir: path.join(this.app.getPath('downloads'), 'OmniForge'),
      lastOutputDir: null,
      updateFolder: this.defaultUpdateFolder(),
      theme: 'dark',
      historyLimit: 50,
      jobConcurrency: 2,
      notifyOnFailure: true,
      soundLevel: 'normal',
      legalAcceptedVersion: null,
      legalAcceptedAppVersion: null,
      legalAcceptedAt: null,
      recipes: []
    };
  }

  loadSettings() {
    try {
      const stored = JSON.parse(fs.readFileSync(this.settingsPath, 'utf8'));
      const merged = { ...this.defaults(), ...stored };
      merged.jobConcurrency = normalizeJobConcurrency(merged.jobConcurrency);
      merged.notifyOnFailure = merged.notifyOnFailure !== false;
      merged.soundLevel = normalizeSoundLevel(merged.soundLevel);
      merged.legalAcceptedVersion = typeof stored.legalAcceptedVersion === 'string' ? stored.legalAcceptedVersion.slice(0, 80) : null;
      merged.legalAcceptedAppVersion = typeof stored.legalAcceptedAppVersion === 'string' ? stored.legalAcceptedAppVersion.slice(0, 80) : null;
      merged.legalAcceptedAt = typeof stored.legalAcceptedAt === 'string' ? stored.legalAcceptedAt.slice(0, 80) : null;
      merged.recipes = sanitizeRecipes(stored.recipes);
      return merged;
    } catch {
      return this.defaults();
    }
  }

  loadHistory() {
    try {
      const stored = JSON.parse(fs.readFileSync(this.historyPath, 'utf8'));
      return Array.isArray(stored) ? stored : [];
    } catch {
      return [];
    }
  }

  writeSettings() {
    const temp = `${this.settingsPath}.tmp`;
    fs.writeFileSync(temp, JSON.stringify(this.settings, null, 2), 'utf8');
    fs.renameSync(temp, this.settingsPath);
  }

  writeHistory() {
    const temp = `${this.historyPath}.tmp`;
    fs.writeFileSync(temp, JSON.stringify(this.history, null, 2), 'utf8');
    fs.renameSync(temp, this.historyPath);
  }

  sanitizeSpec(spec) {
    if (!spec || typeof spec !== 'object') return null;
    const clean = {
      ...spec,
      inputPaths: Array.isArray(spec.inputPaths) ? spec.inputPaths.map((value) => String(value)) : [],
      options: { ...(spec.options && typeof spec.options === 'object' ? spec.options : {}) }
    };
    delete clean.options.password;
    delete clean.options.confirm;
    delete clean.options.acknowledged;
    delete clean.options.acknowledgement;
    return clean;
  }

  queueEntry(job) {
    return {
      id: job.id,
      tool: job.tool,
      label: job.label,
      status: job.status,
      progress: job.progress,
      message: job.message,
      spec: this.sanitizeSpec(job.spec),
      outputPaths: Array.isArray(job.outputPaths) ? job.outputPaths : [],
      data: job.data || null,
      error: job.error || null,
      createdAt: job.createdAt || null,
      startedAt: job.startedAt || null,
      completedAt: job.completedAt || null
    };
  }

  loadQueue() {
    try {
      const stored = JSON.parse(fs.readFileSync(this.queuePath, 'utf8'));
      if (!Array.isArray(stored)) return [];
      return stored
        .filter((entry) => entry && entry.id && entry.tool && entry.spec)
        .map((entry) => ({ ...entry, spec: this.sanitizeSpec(entry.spec) }));
    } catch {
      return [];
    }
  }

  writeQueue(jobs) {
    const entries = Array.isArray(jobs) ? jobs.map((job) => this.queueEntry(job)) : [];
    const temp = `${this.queuePath}.tmp`;
    fs.writeFileSync(temp, JSON.stringify(entries, null, 2), 'utf8');
    fs.renameSync(temp, this.queuePath);
  }

  get() {
    return { ...this.settings };
  }

  save(patch = {}) {
    // Folder paths are kept whole or not at all: a shortened path points at a different folder.
    for (const key of FOLDER_KEYS) {
      if (Object.prototype.hasOwnProperty.call(patch, key)) {
        this.settings[key] = typeof patch[key] === 'string' && patch[key].length <= MAX_PATH_LENGTH ? patch[key] : null;
      }
    }
    for (const key of SHORT_TEXT_KEYS) {
      if (Object.prototype.hasOwnProperty.call(patch, key)) {
        this.settings[key] = typeof patch[key] === 'string' ? patch[key].slice(0, 80) : null;
      }
    }
    if (Object.prototype.hasOwnProperty.call(patch, 'recipes')) {
      this.settings.recipes = sanitizeRecipes(patch.recipes);
    }
    if (Object.prototype.hasOwnProperty.call(patch, 'jobConcurrency')) {
      this.settings.jobConcurrency = normalizeJobConcurrency(patch.jobConcurrency);
    }
    if (Object.prototype.hasOwnProperty.call(patch, 'notifyOnFailure')) {
      this.settings.notifyOnFailure = patch.notifyOnFailure !== false;
    }
    if (Object.prototype.hasOwnProperty.call(patch, 'soundLevel')) {
      this.settings.soundLevel = normalizeSoundLevel(patch.soundLevel);
    }
    this.writeSettings();
    return this.get();
  }

  addHistory(job) {
    const entry = {
      id: job.id,
      tool: job.tool,
      label: job.label,
      status: job.status,
      progress: job.progress,
      message: job.message,
      inputPaths: job.spec?.inputPaths || [],
      outputPaths: job.outputPaths || [],
      error: job.error || null,
      spec: this.sanitizeSpec(job.spec),
      createdAt: job.createdAt || null,
      startedAt: job.startedAt || null,
      completedAt: job.completedAt || null
    };
    this.history.unshift(entry);
    this.history = this.history.slice(0, this.settings.historyLimit || 50);
    this.writeHistory();
  }

  getHistory() {
    return this.history.slice();
  }

  // History only holds finished jobs, so clearing the queue's finished list clears it too.
  clearHistory() {
    const removed = this.history.length;
    this.history = [];
    this.writeHistory();
    return removed;
  }
}

module.exports = { Store, JOB_CONCURRENCY_OPTIONS, SOUND_LEVEL_OPTIONS, normalizeJobConcurrency };
