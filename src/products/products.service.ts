import { BadRequestException, Injectable, InternalServerErrorException, Logger, NotFoundException } from '@nestjs/common';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { DataSource, Repository } from 'typeorm';
import { Product } from './entities/product.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { PaginationDto } from 'src/common/dtos/pagination.dto';
import {validate as isUUID} from 'uuid';
import { ProductImage } from './entities/product-image.entity';

@Injectable()
export class ProductsService {

  private readonly logger = new Logger('ProductsService');

  constructor(
    @InjectRepository(Product)
    private readonly productsRepository: Repository<Product>,
  
    @InjectRepository(ProductImage)
    private readonly productImagesRepository: Repository<ProductImage>,
  
    private readonly dataSource: DataSource ){
  }

  async create(createProductDto: CreateProductDto) {

    try{
      const {images=[], ...productDetails } = createProductDto;

      const product = this.productsRepository.create({
        ...productDetails,
        images: images.map(imagesUrl => this.productImagesRepository.create({url: imagesUrl}))
      });

      await this.productsRepository.save(product);

      return {...product, images};
    }catch(error){
      this.handleExceptions(error);
    }
  }

  async findAll(paginationDto: PaginationDto) {

    const {limit=10, offset=0} = paginationDto;

    const products = await this.productsRepository.find({
      take: limit,
      skip: offset,
      relations: {
        images: true,
      },
    });

    return products.map(product => ({
      ...product,
      images: product.images?.map(img => img.url)
    }))
  }

  async findOne(term: string) {
    let findProduct: Product | null;

    if(isUUID(term)){
      findProduct = await this.productsRepository.findOneBy({id: term});
    }else{
      const queryBuilder = this.productsRepository.createQueryBuilder('prod');

      findProduct = await queryBuilder.
      where('UPPER(title) =:title or slug =:slug', {
        title: term.toUpperCase(),
        slug: term.toLowerCase()
      }).leftJoinAndSelect('prod.images','prodImages')
      .getOne();
    }    

    if(!findProduct){
      throw new NotFoundException(`Product ${term} not exist`);
    }

    return findProduct;
  }

  async finOnePlane(term: string) {
    const {images=[], ...rest}= await this.findOne(term);
    return {
      ...rest,
      images: images.map(img => img.url)
    };
  }

  async update(id: string, updateProductDto: UpdateProductDto) {

    if (!updateProductDto || Object.keys(updateProductDto).length === 0) {
        return this.finOnePlane(id); 
    }

    const {images, ...toUpdate}= updateProductDto

    const product = await this.productsRepository.preload({id, ...toUpdate});

    if(!product){
      throw new NotFoundException(`Producto with id ${id} not exists`);
    }

    if (!images) {
        await this.productsRepository.save(product);
        return this.finOnePlane(id);; 
    }

    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      await queryRunner.manager.delete(ProductImage, {product: {id}});  

      product.images = images.map(img => this.productImagesRepository.create({url: img}));
      
      await queryRunner.manager.save(product);
      await queryRunner.commitTransaction();
      await queryRunner.release();

      return this.finOnePlane(id);

    } catch (error) {

      await queryRunner.rollbackTransaction();
      await queryRunner.release();
      this.handleExceptions(error);
    }
  }

  async remove(id: string) {
    const product = await this.findOne(id);
    await this.productsRepository.remove(product);
  }

  private handleExceptions(error: any){
    if(error.code === '23505'){
        throw new BadRequestException(error.detail);
      }
      this.logger.error(error);
      throw new InternalServerErrorException('Help');
  }
}
