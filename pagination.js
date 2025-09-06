const paginateResults = (model, populate = null) => {
  return async (req, res, next) => {
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 10;
    const startIndex = (page - 1) * limit;
    const endIndex = page * limit;

    // Build query
    let query = model.find(req.filter || {});

    // Apply population if specified
    if (populate) {
      query = query.populate(populate);
    }

    // Apply sorting
    if (req.query.sort) {
      const sortBy = req.query.sort.split(',').join(' ');
      query = query.sort(sortBy);
    } else {
      query = query.sort('-createdAt');
    }

    // Execute query
    const results = await query.skip(startIndex).limit(limit);

    // Get total count
    const total = await model.countDocuments(req.filter || {});

    // Pagination result
    const pagination = {};

    if (endIndex < total) {
      pagination.next = {
        page: page + 1,
        limit
      };
    }

    if (startIndex > 0) {
      pagination.prev = {
        page: page - 1,
        limit
      };
    }

    res.paginatedResults = {
      success: true,
      count: results.length,
      total,
      pagination,
      data: results
    };

    next();
  };
};

module.exports = paginateResults;
