import React from 'react';
import { gaBreadingData } from '../prefilled-data/ga-breading-data';
import ProtocolFormBase from '../helpers/ga-breading/protocol-form-base';
import { connect } from 'react-redux';
import { ajaxSync, updateProject } from '../../../../actions/projects';

const EditableGABreedingProtocolForm = (props) => (
  <ProtocolFormBase
    {...props}
    title="Add a non-standard GA breeding protocol"
    hint="Select an editable protocol template"
    selectionErrorMessage="Select an editable protocol template"
    radioName="editable-protocols"
    gaBreading={gaBreadingData(false)}
    cancelPath="/standard-protocol"
  />
);

const mapStateToProps = (state) => ({
  project: state.project
});

const mapDispatchToProps = {
  updateProjectAction: updateProject,
  ajaxSyncAction: ajaxSync
};

export default connect(
  mapStateToProps,
  mapDispatchToProps
)(EditableGABreedingProtocolForm);


