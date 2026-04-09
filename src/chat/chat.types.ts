export type JoinRoomPayload = {
    username: string,
    room: string
}

export type SendMessagePayload = {
    message: string
}

export type ServerMessage = {
    room: string,
    type: 'system' | 'chat',
    username?: string,
    message: string,
    timestamp: number
}