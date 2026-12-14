import React from 'react';
import { Link } from 'react-router-dom';

const LinkTo = ({ to, label }) => {
  return <Link to={`/${to}`}>{ label || `View ${to}` }</Link>;
};

export default LinkTo;
