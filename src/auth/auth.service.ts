import { BadRequestException, Injectable, InternalServerErrorException, UnauthorizedException } from '@nestjs/common';
import { CreateUserDto } from './dto/create-user.dto';
import { User } from './entities/user.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { LoginUserDto } from './dto/login-user.dto';
import { JwtService } from '@nestjs/jwt';
import { JwtPayload } from './interfaces/jwt-payload.interface';

@Injectable()
export class AuthService {

  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    private readonly jwtService: JwtService
  ){};

  async create(createUserDto: CreateUserDto) {
    try {
      const {password, ...userDate} = createUserDto

      const user = this.userRepository.create({
        ...userDate,
        password: bcrypt.hashSync(password, 10)
      });
      await this.userRepository.save(user);

      return user;
    } catch (error) {
      this.handleExceptions(error);
    }
  }

  async login(loginUserDto: LoginUserDto){

    const { password, email} = loginUserDto;

    const user = await this.userRepository.findOne({
      where: {email},
      select: {email: true, password: true, id: true}
    });

    if (!user){
      throw new UnauthorizedException('Credentials not valid (email)');
    }

    if(!bcrypt.compareSync(password, user.password)){
      throw new UnauthorizedException('Credentials not valid (password)');
    }

    return {
      ...user,
      token: this.getJwtToken({id: user.id})};
  }

  private getJwtToken(payload: JwtPayload){
    const token = this.jwtService.sign(payload);
    return token;
  }
 
  private handleExceptions(error: any): never{
      if(error.code === '23505'){
          throw new BadRequestException(error.detail);
        }
        throw new InternalServerErrorException('Help');
    }
}
