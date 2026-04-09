import { ConnectedSocket, MessageBody, OnGatewayConnection, OnGatewayDisconnect, SubscribeMessage, WebSocketGateway, WebSocketServer } from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import type { JoinRoomPayload, SendMessagePayload, ServerMessage } from './chat.types';

@WebSocketGateway({
  namespace: '/chat',
  cors: {origin: '*'}
})
export class ChatGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server!: Server

  private clients = new Map<string, {username: string; room: string}>()

  handleConnection(client: Socket) {
    
  }

  handleDisconnect(client: Socket) {
    const info = this.clients.get(client.id)
    if(!info) return;
    const {username, room} = info

    const msg: ServerMessage = {
      room,
      type: 'system',
      message: `${username} left the room`,
      timestamp: Date.now()
    }

    this.server.to(room).emit('message', msg)

    this.clients.delete(client.id)
  }

  @SubscribeMessage('join')
  handleJoin(
    @MessageBody() payload: JoinRoomPayload,
    @ConnectedSocket() client: Socket
  ){
    const username = (payload.username || '').trim()
    const room = (payload.room || '').trim()

    if (!username || !room) {
      client.emit('error', {message: 'username and room are required'})
      return
    }

    client.join(room)

    this.clients.set(client.id, {username, room})

    const msg: ServerMessage = {
      room,
      type: 'system',
      message: `${username} joined the room`,
      timestamp: Date.now()
    }

    this.server.to(room).emit('message', msg)

    client.emit('joined', {room, username})
  }

  @SubscribeMessage('send')
  handleSend(
    @MessageBody() payload: SendMessagePayload,
    @ConnectedSocket() client: Socket
  ) {
    const info = this.clients.get(client.id)
    if(!info) {
      client.emit('error', {message: 'You must join a room first'})
      return
    }

    const message = (payload.message || '').trim()
    if (!message) return

    const msg: ServerMessage = {
      room: info.room,
      type: 'chat',
      username: info.username,
      message,
      timestamp: Date.now()
    }

    this.server.to(info.room).emit('message', msg)
  }
}
