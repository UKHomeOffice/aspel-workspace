import React from 'react';
import { connect } from 'react-redux';
import classnames from 'classnames';
import isEmpty from 'lodash/isEmpty';
import schemaMap from '../../schema';

const mapStateToProps = (state, props) => {
  const values = !isEmpty(state.project)
    ? state.project
    : state.projects.find(project => project.id === props.project);
  const schema = schemaMap[state.application.schemaVersion];
  const sections = Object.values(schema());

  return {
    values,
    sections,
    application: state.application,
    imageRoot: (state.static && state.static.imageRoot) || '/attachment'
  };
};

class DownloadLink extends React.Component {
  getRenderer = () => {
    if (this.props.renderer === 'ppl') {
      return import('./renderers/ppl').then(m => m.default);
    }

    return import('./renderers/docx').then(m => m.default);
  };

  generate = () => {
    return Promise.resolve()
      .then(() => this.getRenderer())
      .then(renderer => renderer(this.props.application).render(this.props));
  };

  render() {
    if (!this.props.project) {
      return null;
    }

    return (
      <a className={classnames('download', this.props.className)} href='#' onClick={this.generate}>
        {this.props.label || 'Download'}
      </a>
    );
  }
}

export default connect(mapStateToProps)(DownloadLink);
