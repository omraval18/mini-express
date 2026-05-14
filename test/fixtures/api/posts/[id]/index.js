'use strict';

exports.patch = (req, res) => {
  res.json({ postId: req.params.id, ok: true });
};
