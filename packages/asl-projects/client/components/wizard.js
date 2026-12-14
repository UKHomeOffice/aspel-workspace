import React from 'react';
import {clamp} from 'lodash';

import flatten from 'lodash/flatten';

class Wizard extends React.Component {
  static defaultProps = {
    step: 0,
    onProgress: null
  };

  advance() {
    const step = Math.min(this.props.step + 1, React.Children.count(this.props.children) - 1);
    this.props.onProgress && this.props.onProgress(step);
  }

  retreat() {
    const step = Math.max(this.props.step - 1, 0);
    this.props.onProgress && this.props.onProgress(step);
  }

  goto(step) {
    this.props.onProgress && this.props.onProgress(
      clamp(
        step,
        0,
        Math.max(this.props.children.length - 1, 0)
      )
    );
  }

  render() {
    const children = flatten(this.props.children);
    const child = children && children[this.props.step];
    if (!child) {
      return null;
    }
    return React.cloneElement(child, {
      advance: () => this.advance(),
      retreat: () => this.retreat(),
      goto: (step) => this.goto(step)
    });
  }

}

export default Wizard;
