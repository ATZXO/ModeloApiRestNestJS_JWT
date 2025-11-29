import { ApiProperty } from "@nestjs/swagger";
import { IsEmail, IsString, MinLength } from "class-validator";

export class LoginUserDto {

    @ApiProperty({
    description: 'User email address',
    })
    @IsString()
    @IsEmail()
    email: string;

    @ApiProperty({
    description: 'User password',
    })
    @IsString()
    @MinLength(6)
    password: string;
}