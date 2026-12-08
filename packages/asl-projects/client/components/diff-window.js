import React, { Fragment, useState, useEffect, useMemo } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import classnames from 'classnames';
import { Value } from 'slate';
import get from 'lodash/get';
import { Warning } from '@ukhomeoffice/react-components';
import { fetchQuestionVersions } from '../actions/projects';
import { mapAnimalQuantities, animalQuantitiesDiff, durationDiffDisplay, additionalAvailabilityDiff, checkboxDiffDisplay } from '../helpers';
import Modal from './modal';
import ReviewField from './review-field';
import Tabs from './tabs';
import { findArrayDifferences } from '../helpers/array-diff';
import { getChanges, findSteps } from '../helpers/document-diff';
import normaliseWhitespace from '../helpers/normalise-whitespace';
import { getComparisonFieldConfig } from '../helpers/diff-window-field-config';

const DEFAULT_LABEL = 'No answer provided';

const DiffWindow = (props) => {
  const [modalOpen, setModelOpen] = useState(false);
  const [active, setActive] = useState(0);
  const [loading, setLoading] = useState(false);
  const {
    resolvedType,
    comparisonType,
    resolvedOptions
  } = getComparisonFieldConfig(props);

  const project = useSelector(state => state.project);
  // mainly contain proposed values with quantities
  const currentValues =  mapAnimalQuantities(project, props.name);
  const isRa = useSelector(state => state.application.schemaVersion === 'RA');
  const { firstId, previousId, grantedId } = useSelector(state => get(state, 'static.versionsForComparison', {}));
  const versions = useMemo(() => {
    const arr = [];
    if (props.changedFromGranted) {
      arr.push('granted');
      if (props.changedFromLatest && grantedId !== previousId) {
        arr.push('latest');
      }
    } else {
      if (props.changedFromFirst && firstId !== previousId) {
        arr.push('first');
      }
      if (props.changedFromLatest) {
        arr.push('latest');
      }
    }

    return arr;
  }, [props.changedFromGranted, props.changedFromFirst, props.changedFromLatest, firstId, previousId, grantedId]);
  const activeVersion = versions[active];

  const dispatch = useDispatch();

  const questionVersion = useSelector(state => get(state.questionVersions, `['${props.name}'].${activeVersion}`));
  const { before, changes, hasLoadedVersion } = useMemo(() => {
    const before = questionVersion && questionVersion.value;

    // dealing with protocol step when it was moved from normal to reusable
    if (before === undefined && props.stepId && props.previousProtocols) {
      const beforeSteps = findSteps(activeVersion, props.previousProtocols, props.protocolId, props.stepId, props.fieldName);
      if (beforeSteps) {
        return { before: beforeSteps, changes: getChanges(props.value, beforeSteps), hasLoadedVersion: true };
      }
    }

    const changes = props.type === 'keywords' && props.value.length > 0 && before
      ? findArrayDifferences(before, props.value)
      : get(questionVersion, 'diff', { added: [], removed: [] });

    return { before, changes, hasLoadedVersion: !!questionVersion };
  }, [questionVersion, activeVersion, props.type, props.value, props.stepId, props.previousProtocols, props.protocolId, props.fieldName, props.name]);

  useEffect(() => {
    if (!hasLoadedVersion && modalOpen) {
      setLoading(true);
      dispatch(fetchQuestionVersions(props.name, { version: activeVersion, type: comparisonType, isRa }))
        .finally(() => setLoading(false));
    }
  }, [props.name, activeVersion, modalOpen, comparisonType, isRa, hasLoadedVersion, dispatch]);

  const toggleModal = e => {
    e.preventDefault();
    setModelOpen(!modalOpen);
  };

  const selectTab = n => e => {
    e.preventDefault();
    setActive(n);
  };

  const parseValue = (val) => {
    if (typeof val === 'string') {
      val = JSON.parse(val || '{}');
    }
    return Value.fromJSON(val || {});
  };

  const hasContentChanges = (a, b, type) => {
    if (type !== 'texteditor') {
      return true;
    }

    const before = parseValue(a);
    const after = parseValue(b);

    return normaliseWhitespace(before.document.text) !== normaliseWhitespace(after.document.text);
  };

  const decorateNode = (parts) => {

    return (node) => {
      const decorations = [];
      if (!node.type) {
        let start = 0;

        const getDiffs = text => {
          const length = text.text.length;
          return parts.filter(d => {
            const end = d.start + d.count;
            const startsInside = d.start >= start && d.start < start + length;
            const endsInside = end > start && end <= start + length;
            const wrapsAround = d.start < start && end > start + length;
            return startsInside || endsInside || wrapsAround;
          });
        };

        for (const txt of node.texts()) {
          const [text, path] = txt;
          const localDiffs = getDiffs(text);

          localDiffs.forEach(d => {
            decorations.push({
              type: d.removed ? 'removed' : 'added',
              data: {
                value: d.value
              },
              anchor: {
                path,
                key: text.key,
                offset: d.start - start
              },
              focus: {
                path,
                key: text.key,
                offset: d.start - start + d.count
              }
            });
          });

          start += text.text.length + 1;
        }

      }

      return decorations;

    };

  };

  const renderDecoration = (props) => {
    const { children, decoration, attributes } = props;
    return <span className={classnames('diff', decoration.type)} {...attributes}>{ children }</span>;
  };

  const renderDiff = (parts, value, isBefore) => {
    if (props.type === 'animal-quantities') {
      if (!value || !value.species) {
        value = mapAnimalQuantities(project, props.name);
      }
    }

    const getLabel = item => {
      if (!resolvedOptions || !Array.isArray(resolvedOptions)) {
        return item;
      }

      const option = resolvedOptions.find(opt => opt.value === item);
      return option ? option.label : item;
    };

    const radioDiff = () => {
      const booleanValue = typeof value === 'boolean'
        ? (value ? 'Yes' : 'No')
        : value;

      return (
        <p>
          {
            value === undefined ? (
              <em>{DEFAULT_LABEL}</em>
            ) : (
              <span className={`diff ${parts.added ? 'added' : 'removed'}`}>
                {booleanValue}
              </span>
            )
          }
        </p>
      );
    };

    const arrayDiff = () => {
      return parts
        .reduce((arr, { value, added, removed }) => {
          return [ ...arr, ...value.map(v => ({ value: v, added, removed })) ];
        }, [])
        .map(item => ({ ...item, label: getLabel(item.value) }))
        .map(({ value, added, removed, label }) => {
          return <li key={value}><span className={classnames({ added, removed, diff: (added || removed) })}>{ label }</span></li>;
        });
    };

    const permissiblePurposeDiff = () => {
      const diffs = parts
        .reduce((arr, {value, added, removed}) => {
          return [...arr, ...value.map(v => ({value: v, added, removed}))];
        }, []);

      const Option = ({option}) => {
        const diff = diffs.find(d => d.value === option.value);
        if (diff) {
          const { added, removed, value } = diff;
          const { label } = option;
          return <li key={value}><span className={classnames({ added, removed, diff: (added || removed) })}>{ label }</span></li>;
        }
        return null;
      };

      return props.options
        .map(option => {
          if (option.value === 'translational-research') {
            return <ul key={option.value}>
              {
                option.reveal.options.map(o => <Option option={o} key={o.value} />)
              }
            </ul>;
          }
          return <Option option={option} key={option.value} />;
        });
    };

    switch (resolvedType) {
      case 'text':
        return (
          <p>
            {
              parts.length
                ? parts.map(({ value, added, removed }) => (
                  <span key={value} className={classnames({ added, removed, diff: (added || removed) })}>{ value }</span>
                ))
                : value || <em>{ DEFAULT_LABEL }</em>
            }
          </p>
        );

      case 'checkbox':
      case 'location-selector':
      case 'objective-selector': {
        const beforeValue = before || [];
        const afterValue = props.value || [];
        return checkboxDiffDisplay({
          before: beforeValue,
          value: afterValue,
          isBefore,
          DEFAULT_LABEL
        });
      }
      case 'duration':
        return durationDiffDisplay({
          before,
          value,
          isBefore,
          DEFAULT_LABEL
        });
      case 'additional-availability':
        return additionalAvailabilityDiff({
          before,
          value,
          props,
          isBefore,
          DEFAULT_LABEL
        });
      case 'species-selector':
        return parts.length
          ? (
            <ul>
              { arrayDiff() }
            </ul>
          )
          : (
            <p>
              <em>{ DEFAULT_LABEL }</em>
            </p>
          );
      case 'keywords':
        if (parts.length) {
          return (
            <ul>
              { arrayDiff() }
            </ul>
          );
        } else if ((value || []).length >= 1) {
          return (
            <ul>
              {
                value.map((keyword, i) => (
                  <li key={i}>{keyword}</li>
                ))
              }
            </ul>
          );
        } else {
          return (
            <p>
              <em>{ DEFAULT_LABEL }</em>
            </p>
          );
        }
      case 'radio':
        return radioDiff();
      case 'permissible-purpose':
        return parts.length
          ? (
            <ul>
              { permissiblePurposeDiff() }
            </ul>
          )
          : (
            <p>
              <em>{ DEFAULT_LABEL }</em>
            </p>
          );
      case 'animal-quantities':
        return animalQuantitiesDiff({
          before,
          value,
          props,
          currentValues,
          isBefore,
          getLabel,
          DEFAULT_LABEL
        });

      default:
        return (
          <ReviewField
            key={value + active + JSON.stringify(parts)}
            {...props}
            name={props.name}
            decorateNode={decorateNode(parts)}
            renderDecoration={renderDecoration}
            options={resolvedOptions}
            type={resolvedType}
            value={value}
            values={{[props.name]: value}}
            diff={true}
            noComments
          />
        );

    }
  };

  const controls = () => {
    const labels = {
      granted: 'Current licence',
      first: 'Initial submission',
      latest: 'Previous version'
    };

    return (versions.length === 2)
      ? (
        <Fragment>
          <Tabs active={active}>
            <a href="#" onClick={selectTab(0)}>{ labels[versions[0]] }</a>
            <a href="#" onClick={selectTab(1)}>{ labels[versions[1]] }</a>
          </Tabs>
        </Fragment>
      )
      : (
        <Fragment>
          <h3>{labels[versions[0]]}</h3>
        </Fragment>
      );
  };

  const compare = () => {

    const hasVisibleChanges = hasContentChanges(before, props.value, comparisonType);
    let { removed, added } = changes;
    if (resolvedType === 'radio') {
      removed = { added: false };
      added = { added: true };
    }

    return <Fragment>
      {
        !hasVisibleChanges && <div className="govuk-grid-row">
          <div className="govuk-grid-column-full">
            <Warning>
              <p>There are no changes to the text in this answer. The changes might include formatting or images.</p>
            </Warning>
          </div>
        </div>
      }
      <div className="govuk-grid-row">
        <div className="govuk-grid-column-one-half">
          {
            controls()
          }
          <div className="panel light-grey before">
            { loading ? <p>Loading...</p> : renderDiff(removed, before, true) }
          </div>
        </div>
        <div className="govuk-grid-column-one-half">
          <h3>Proposed</h3>
          <div className="panel light-grey after">
            { renderDiff(added, props.value, false) }
          </div>
        </div>
      </div>
    </Fragment>;
  };

  return modalOpen
    ? (
      <Modal onClose={toggleModal}>
        <div className="diff-window">
          <div className="diff-window-header">
            <h1>See what&apos;s changed</h1>
            <a href="#" className="float-right close" onClick={toggleModal}>Close</a>
          </div>
          <div className="diff-window-body">
            <h2>{props.label}</h2>
            { compare() }
          </div>
          <div className="diff-window-footer">
            <h3><a href="#" className="float-right close" onClick={toggleModal}>Close</a></h3>
          </div>
        </div>
      </Modal>
    )
    : <a href="#" className="modal-trigger" onClick={toggleModal}>See what&apos;s changed</a>;
};

export default DiffWindow;
