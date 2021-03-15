var Server = require('socket.io');
var io = null;

let sockets = []

exports.io = function () {
  return io;
};

exports.initialize = function(httpServer) {
  io = Server(httpServer);
  io.on("connection", (socket) => {
    sockets.push(socket) //handshake.auth.token
    //check for notifications, send all unseen notifications
    socket.on("disconnect", (reason) => {
      sockets.splice(sockets.findIndex(e => e.id === socket.id), 1)
    })
  });
  return io
};

exports.emit = (message) => {
  //check if user is connected, save notification to db if not.
  sockets[0].emit("chat message", message)
}