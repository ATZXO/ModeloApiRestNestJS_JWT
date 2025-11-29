import { ApiProperty } from "@nestjs/swagger";
import { IsArray, IsIn, IsInt, IsNumber, IsOptional, IsPositive, IsString, MinLength } from "class-validator";

export class CreateProductDto {

        @ApiProperty({
        description: 'Product title',
        nullable: false,
        minLength: 1
        })
        @IsString()
        @MinLength(1)
        title: string;

        @ApiProperty({
        description: 'Product price',
        required: false,
        minimum: 0,
        })
        @IsNumber()
        @IsOptional()
        @IsPositive()
        price?: number;

        @ApiProperty({
        description: 'Product description',
        required: false,
        })
        @IsString()
        @IsOptional()
        description?: string;

        @ApiProperty({
        description: 'Product slug',
        required: false,
        })
        @IsString()
        @IsOptional()
        slug?: string;

        @ApiProperty({
        description: 'Product stock',
        required: false,
        minimum: 0,
        })
        @IsInt()
        @IsOptional()
        @IsPositive()
        stock?: number;

        @ApiProperty({
        description: 'Product sizes',
        type: [String],
        })
        @IsString({ each: true })
        @IsArray()
        sizes: string[];

        @ApiProperty({
        description: 'Product gender',
        enum: ['men', 'women', 'kid', 'unisex']
        })
        @IsIn(['men', 'women', 'kid', 'unisex'])
        gender: string;

        @ApiProperty({
        description: 'Product tags',
        required: false,
        type: [String],
        })
        @IsString({ each: true })
        @IsArray()
        @IsOptional()
        tags: string[];

        @ApiProperty({
        description: 'Product images',
        required: false,
        type: [String],
        })
        @IsString({ each: true })
        @IsArray()
        @IsOptional()
        images?: string[];
}
