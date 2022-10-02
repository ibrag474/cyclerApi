const Server = require('socket.io')
const { decodeToken } = require('../utils/jwt/jwt')
let io = null;

let sockets = []

exports.io = function () {
  return io;
};
//will be used for chat
exports.initialize = function(httpServer) {
  io = Server(httpServer);
  io.on("connection", (socket) => {
    decodeToken(socket.handshake.auth.token, (err, user) => {
      if (!err) {
        socket.handshake.auth.userid = user.userid
        sockets.push(socket)
        //check for notifications, send all unseen notifications
      } else {
        console.error(err)
        socket.emit("error", "Failed to verify token.")
      }
    })
    socket.on("disconnect", (reason) => {
      sockets.splice(sockets.findIndex(e => e.id === socket.id), 1)
    })
  });
  return io
};

exports.emit = (userid, message) => {
  const clients = sockets.filter( e => e.handshake.auth.userid == userid )
  if (clients.length > 0) {
    clients.forEach(soc => {
      soc.emit("chat message", message)
    })
  } else {
    //save notification to db
  }
}