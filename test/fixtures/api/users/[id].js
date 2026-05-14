'use strict';

exports.get = (req, res) => {
  res.json({ id: req.params.id });
};
