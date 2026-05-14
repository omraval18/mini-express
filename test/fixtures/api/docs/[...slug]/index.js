'use strict';

exports.get = (req, res) => {
  res.json({ slug: req.params.slug });
};
