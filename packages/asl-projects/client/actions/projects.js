import omit from 'lodash/omit';
import debounce from 'lodash/debounce';
import cloneDeep from 'lodash/cloneDeep';
import isEqual from 'lodash/isEqual';
import pick from 'lodash/pick';
import shasum from 'shasum';

import * as types from './types';
import database from '../database';
import { showMessage, showWarning, throwError } from './messages';
import sendMessage, { postError } from './messaging';
import { getConditions } from '../helpers';
import cleanProtocols from '../helpers/clean-protocols';
import sha from 'sha.js';
import { keyBy } from 'lodash';

const CONDITIONS_FIELDS = ['conditions', 'retrospectiveAssessment'];

const jsondiff = require('jsondiffpatch').create({
  objectHash: obj => {
    return obj.id || sha('sha256').update(JSON.stringify(obj)).digest('hex');
  }
});

const getUrl = (state, suffix) => {
  const url = state.application.basename.replace(/\/edit?/, '').replace(/\/full-application?/, '');
  return `${url}${suffix}`;
};

// noinspection JSUnusedGlobalSymbols
export function loadProjects() {
  return dispatch => {
    return database()
      .then(db => db.list())
      .then(projects => dispatch({ type: types.LOAD_PROJECTS, projects }))
      .catch(error => dispatch({ type: types.ERROR, error }));
  };
}

// noinspection JSUnusedGlobalSymbols
export function loadProject(id) {
  return dispatch => {
    return database()
      .then(db => db.read(id))
      .then(project => dispatch({ type: types.LOAD_PROJECT, project }))
      .catch(error => dispatch({ type: types.ERROR, error }));
  };
}

// noinspection JSUnusedGlobalSymbols
export function setProject(project) {
  return {
    type: types.SET_PROJECT,
    project
  };
}

// noinspection JSUnusedGlobalSymbols
export function createProject(project) {
  return dispatch => {
    return database()
      .then(db => db.create(project))
      .then(project => {
        dispatch({ type: types.CREATE_PROJECT, project });
        dispatch(showMessage('Project created!'));
        return project;
      })
      .catch(error => dispatch({ type: types.ERROR, error }));
  };
}

// noinspection JSUnusedGlobalSymbols
export function importProject(project) {
  return dispatch => {
    return database()
      .then(db => db.create(omit(project, 'id')))
      .then(project => dispatch({ type: types.CREATE_PROJECT, project }))
      .then(() => dispatch(showMessage('Project imported!')))
      .catch(error => dispatch({ type: types.ERROR, error }));
  };
}

// noinspection JSUnusedGlobalSymbols
export function deleteProject(id) {
  return dispatch => {
    return database()
      .then(db => db.delete(id))
      .then(() => dispatch({ type: types.DELETE_PROJECT, id }))
      .then(() => dispatch(showMessage('Project deleted!')))
      .catch(error => dispatch({ type: types.ERROR, error }));
  };
}

export function updateProject(project) {
  return {
    type: types.UPDATE_PROJECT,
    project: cloneDeep(project)
  };
}

export function saveReusableSteps(reusableSteps) {
  return (dispatch, getState) => {
    const state = getState();
    const newState = {
      ...state.project,
      reusableSteps: {
        ...state.project.reusableSteps,
        ...keyBy(reusableSteps.map(step => ({ ...step })), 'id') // Ensure cloned steps
      }
    };
    dispatch(updateProject(newState));
    // noinspection JSCheckFunctionSignatures
    return debouncedSyncProject(dispatch, getState);
  };
}

export function addChange(change) {
  return {
    type: types.ADD_CHANGE,
    change
  };
}

export function setChanges(changes = {}, version = 0) {
  return {
    type: types.SET_CHANGES,
    first: changes.first || [],
    granted: changes.granted || [],
    latest: changes.latest || [],
    version
  };
}

export function setAdded(added = {}) {
  return {
    type: types.SET_ADDED,
    first: added.first || [],
    granted: added.granted || [],
    latest: added.latest || []
  };
}

export function updateSavedProject(project) {
  return {
    type: types.UPDATE_SAVED_PROJECT,
    project
  };
}

export function isSyncing() {
  return {
    type: types.IS_SYNCING
  };
}

export function doneSyncing() {
  return {
    type: types.DONE_SYNCING
  };
}

export function syncError() {
  return {
    type: types.SYNC_ERROR
  };
}

export function syncErrorResolved() {
  return {
    type: types.SYNC_ERROR_RESOLVED
  };
}

const debouncedUpdate = debounce((id, data, dispatch) => {
  return database()
    .then(db => db.update(id, data))
    .then(() => updateSavedProject(data))
    // TODO: notify user autosaved.
    .catch(err => dispatch({ type: types.ERROR, err }));
}, 500, { maxWait: 5000 });

export function indexedDBSync(data) {
  return (dispatch, getState) => {
    const project = getState().project;
    const newState = {
      ...cloneDeep(project),
      ...cloneDeep(data)
    };
    dispatch(updateProject(newState));
    const id = project.id;
    // noinspection JSCheckFunctionSignatures
    return debouncedUpdate(id, newState, dispatch);
  };
}

const conditionsToSync = (state) => {
  if (state.application.isSyncing) {
    return null;
  }
  const projectConditions = getConditionsToSync(state.project);
  if (!isEqual(getConditionsToSync(state.savedProject), projectConditions)) {
    return projectConditions;
  }
  return state.project.protocols.reduce((data, protocol) => {
    if (data) {
      return data;
    }
    const protocolConditions = getConditionsToSync(state.project, protocol.id);
    if (!isEqual(getConditionsToSync(state.savedProject, protocol.id), protocolConditions)) {
      return protocolConditions;
    }
    return null;
  }, null);
};

const getConditionsToSync = (project, protocolId) => {
  if (protocolId) {
    const protocol = project.protocols.find(p => p.id === protocolId);
    return {
      ...pick(protocol, CONDITIONS_FIELDS),
      protocolId
    };
  }
  return pick(project, CONDITIONS_FIELDS);
};

const syncConditions = (dispatch, getState) => {
  const state = getState();
  const data = conditionsToSync(state);
  if (!data) {
    return Promise.resolve();
  }

  dispatch(isSyncing());

  const params = {
    state,
    method: 'PUT',
    url: getUrl(state, '/conditions'),
    data
  };

  return Promise.resolve()
    .then(() => sendMessage(params))
    .then(() => {
      dispatch(doneSyncing());
      if (state.application.syncError) {
        dispatch(syncErrorResolved());
        dispatch(showMessage('Saved successfully'));
      }
    })
    .then(() => dispatch(updateSavedProject(applyConditions(state.savedProject, data))))
    .then(() => syncConditions(dispatch, getState))
    .catch(err => {
      return onSyncError(syncConditions, err, dispatch, getState);
    });
};

const applyConditions = (state, conditions) => {
  if (conditions.protocolId) {
    const protocols = state.protocols.map(p => {
      if (p.id === conditions.protocolId) {
        return { ...p, ...pick(conditions, CONDITIONS_FIELDS) };
      }
      return p;
    });
    return { ...state, protocols };
  }
  return { ...state, ...pick(conditions, CONDITIONS_FIELDS) };
};

const shouldSyncProject = state => {
  if (state.application.isSyncing) {
    return false;
  }
  return !isEqual(state.savedProject, state.project);
};

const onSyncError = (func, error, dispatch, getState, ...args) => {
  dispatch(doneSyncing());
  dispatch(syncError());
  const errorCount = getState().application.errorCount;
  if (error.code === 'UPDATE_REQUIRED') {
    return dispatch(throwError('This software has been updated. You must refresh your browser to avoid losing work.'));
  }

  if (errorCount > 5) {
    // noinspection JSIgnoredPromiseFromCall
    postError({ error });
    return dispatch(throwError('Failed to save your changes. Try refreshing your browser to continue. If the problem persists then please report to aspeltechnicalqueries@homeoffice.gov.uk'));
  }
  dispatch(throwError(`Failed to save, trying again in ${Math.pow(2, errorCount)} seconds`));
  return setTimeout(() => func(dispatch, getState, ...args), 1000 * Math.pow(2, errorCount));
};

function getProjectWithConditions(project) {
  return {
    ...project,
    conditions: getConditions(project),
    protocols: (project.protocols || []).map(protocol => {
      return {
        ...protocol,
        conditions: getConditions(protocol, project)
      };
    })
  };
}

const wait = t => new Promise(resolve => setTimeout(resolve, t));

const syncProject = (dispatch, getState) => {
  const state = getState();

  if (!shouldSyncProject(state)) {
    return Promise.resolve();
  }

  dispatch(isSyncing());

  // Create a deep clone of the project to ensure no mutations
  const project = cloneDeep(
    state.application.schemaVersion > 0
      ? getProjectWithConditions(state.project)
      : state.project
  );

  const patch = jsondiff.diff(state.savedProject, project);
  if (!patch) {
    dispatch(updateSavedProject({ ...project })); // Ensure new reference
    dispatch(doneSyncing());
    return Promise.resolve();
  }

  const params = {
    state,
    method: 'PUT',
    url: state.application.basename,
    data: cloneDeep(patch)
  };

  return Promise.resolve()
    .then(() => dispatch(updateProject({ ...project }))) // New reference
    .then(() => sendMessage(params))
    .then(json => {
      dispatch(setChanges({ ...json.changes }, state.changes.version));
      dispatch(setAdded({ ...json.added }));
      dispatch(doneSyncing());
      if (state.application.syncError) {
        dispatch(syncErrorResolved());
        dispatch(showMessage('Saved successfully'));
      }
      return json;
    })
    .then(response => {
      // Create a deep clone before patching
      const baseState = cloneDeep(state.savedProject);
      const patched = jsondiff.patch(baseState, patch);

      const checksumOmit = [...(response.checksumOmit || []), 'id'];
      if (response.checksum !== shasum(omit(patched, ...checksumOmit))) {
        dispatch(showWarning('This project has been updated elsewhere. [Reload the page]() to get the latest version.'));
      }

      // Ensure final dispatch uses immutable update
      dispatch(updateSavedProject(cloneDeep(patched)));
    })
    .then(() => wait(2000))
    .then(() => syncProject(dispatch, getState))
    .catch(err => {
      onSyncError(syncProject, err, dispatch, getState);
    });
};

const debouncedSyncConditions = debounce((dispatch, getState) => {
  return syncConditions(dispatch, getState);
}, 1000, { maxWait: 5000, leading: true });

export function updateRetrospectiveAssessment(retrospectiveAssessment) {
  return (dispatch, getState) => {
    const state = getState();
    const newState = {
      ...state.project,
      retrospectiveAssessment
    };
    dispatch(updateProject(newState));
    return debouncedSyncConditions(dispatch, getState);
  };
}

export function updateConditions(type, conditions, protocolId) {
  return (dispatch, getState) => {
    const state = getState();
    const cleanConditions = cloneDeep(conditions); // Ensure clean copy

    const newConditions = !protocolId
      ? [
        ...(state.project.conditions || []).filter(condition => condition.type !== type),
        ...cleanConditions
      ]
      : [
        ...((state.project.protocols || [])
          .find((p => p.id === protocolId) || {}).conditions || []).filter(condition => condition.type !== type),
        ...cleanConditions
      ];

    const newState = cloneDeep(state.project);
    if (protocolId) {
      newState.protocols = newState.protocols.map(protocol => {
        if (protocol.id === protocolId) {
          return { ...protocol, conditions: newConditions };
        }
        return protocol;
      });
    } else {
      newState.conditions = type === 'legacy' ? cleanConditions : newConditions;
    }
    dispatch(updateProject(newState));
    return debouncedSyncConditions(dispatch, getState);
  };
}

export function fetchQuestionVersions(key, { version, type, isRa }) {

  return (dispatch, getState) => {
    const state = getState();

    const params = {
      state,
      url: getUrl(state, `/question/${key}?version=${version}&type=${type}&isRa=${isRa}`)
    };

    return Promise.resolve()
      .then(() => sendMessage(params))
      .then(value => dispatch({ type: types.LOAD_QUESTION_VERSIONS, value, key, version }))
      .catch(error => dispatch({ type: types.ERROR, error }));
  };
}

const debouncedSyncProject = debounce((...args) => {
  return syncProject(...args);
}, 2000, { maxWait: 20000, leading: false });

export const ajaxSync = changed => {
  return (dispatch, getState) => {
    const { project, savedProject, application: { establishment, schemaVersion } } = getState();

    const clonedProject = cloneDeep(project);
    const clonedSavedProject = cloneDeep(savedProject);

    const newState = cleanProtocols({
      state: clonedProject,
      savedState: clonedSavedProject,
      changed,
      establishment,
      schemaVersion
    });

    dispatch(updateProject(newState));
    // noinspection JSCheckFunctionSignatures
    return debouncedSyncProject(dispatch, getState);
  };
};
