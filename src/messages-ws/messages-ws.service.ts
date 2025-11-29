import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Socket } from 'socket.io';
import { User } from 'src/auth/entities/user.entity';
import { Repository } from 'typeorm';

interface ConnectedClients {
    [id: string]: {
        socket: Socket,
        user: User,
    }
}

@Injectable()
export class MessagesWsService {

    private connectedClients: ConnectedClients = { }

    constructor(
        @InjectRepository(User)
        private readonly userRepository: Repository<User>
    ){}

    async registerCliente(client: Socket, idUser: string){

        const user = await this.userRepository.findOneBy({id: idUser});

        if(!user) throw new Error('User not found');
        if(!user.isActive) throw new Error('User not active');

        this.connectedClients[client.id] = { 
            socket: client,
            user: user,
        };
    }

    removeClient(clienteId: string){
        delete this.connectedClients[clienteId];
    }

    getConnectedClients(): string[]{
        return Object.keys(this.connectedClients);
    }

    getUserFullName(idSocket: string){
        return this.connectedClients[idSocket].user.fullName;
    }

}
