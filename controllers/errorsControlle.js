exports.pageNotFound = (req, res) => {

  res.status(404).render('404', {
    pageTitle: 'Page Not Found',
    currentPage: '',
    isLoggedIn: req.session.isLoggedIn,
     user: req.session.user,
  });

};
