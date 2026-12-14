// Starts the web server. fail(message) runs if the port is not free.
export function listen(app, port, fail) {
  const server = app.listen(port, (e) => {
    if (e) return fail(e.code === 'EADDRINUSE' ? `Port ${port} is already in use. Change PORT in .env.` : e.message);
    console.log(`Teacher Evaluation System: http://localhost:${server.address().port}`);
    console.log('Press Ctrl+C to stop.');
  });
  return server;
}
