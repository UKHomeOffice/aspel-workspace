import React from 'react';
import { hydrateRoot } from 'react-dom/client';
import { Provider } from 'react-redux';

// eslint-disable-next-line implicit-dependencies/no-implicit
import Component from '{{page}}';
// eslint-disable-next-line implicit-dependencies/no-implicit
import configureAppStore from '@asl/service/ui/store';
import { Wrapper } from '@ukhomeoffice/asl-components';
// eslint-disable-next-line implicit-dependencies/no-implicit
import ErrorBoundary from '@asl/projects/client/components/error-boundary';
// eslint-disable-next-line implicit-dependencies/no-implicit

const store = configureAppStore(window.INITIAL_STATE || {});

hydrateRoot(
  document.getElementById('page-component'),
  <Provider store={store}>
    <Wrapper>
      <ErrorBoundary>
        <Component />
      </ErrorBoundary>
    </Wrapper>
  </Provider>
);
