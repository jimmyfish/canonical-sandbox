import { MigrationInterface, QueryRunner } from "typeorm";

export class AddBalanceAndTokensToUsers1767527505118 implements MigrationInterface {
    name = 'AddBalanceAndTokensToUsers1767527505118'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "users" ADD "balance" numeric(10,2) NOT NULL DEFAULT '0'`);
        await queryRunner.query(`ALTER TABLE "users" ADD "rememberToken" character varying`);
        await queryRunner.query(`ALTER TABLE "users" ADD "forgotToken" character varying`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "forgotToken"`);
        await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "rememberToken"`);
        await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "balance"`);
    }

}
