import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Config, ConfigDocument } from '../schemas/config.schema';

@Injectable()
export class AdminService {
  constructor(
    @InjectModel(Config.name) private cfgModel: Model<ConfigDocument>,
  ) {}

  async getConfig() {
    let doc = await this.cfgModel.findOne({ active: true }).lean();
    if (!doc) {
      const created = await this.cfgModel.create({
        year: new Date().getFullYear(),
        taxRate: 0.1,
        nprOptions: [0.25, 0.4, 0.6],
        active: true,
      });
      doc = await this.cfgModel.findById(created._id).lean();
    }
    return doc;
  }

  async update(partial: Partial<Config>) {
    const current = await this.getConfig();
    if (!current || !current._id) {
      throw new Error('No active config found to update.');
    }
    await this.cfgModel.updateOne({ _id: current._id }, { $set: partial });
    return this.getConfig();
  }
}
