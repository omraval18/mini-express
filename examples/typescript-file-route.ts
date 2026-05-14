import mini = require('..');

const route: mini.FileRouteModule = {
  get(req, res) {
    res.json({ id: req.params.id });
  }
};

export = route;
