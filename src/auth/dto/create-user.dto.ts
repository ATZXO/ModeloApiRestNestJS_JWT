import { ApiProperty } from "@nestjs/swagger";
import { IsArray, IsBoolean, IsEmail, IsOptional, IsString, IsStrongPassword, MinLength } from "class-validator";

export class CreateUserDto {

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
    @IsStrongPassword({
        minLength: 6,
        minLowercase: 1,
        minUppercase: 1,
        minNumbers: 1,
        minSymbols: 0,
    })
    password: string;

    @ApiProperty({
    description: 'User full name',
    })
    @IsString()
    @MinLength(1)    
    fullName: string;
}