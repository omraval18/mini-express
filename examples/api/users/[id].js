'use strict';

exports.get = (req, res) => {
  res.json({ userId: req.params.id });
};
