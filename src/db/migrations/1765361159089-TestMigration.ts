import { MigrationInterface, QueryRunner } from "typeorm";

export class TestMigration1765361159089 implements MigrationInterface {
    name = 'TestMigration1765361159089'

    public async up(queryRunner: QueryRunner): Promise<void> {
        // Write your migration SQL here
        // Example:
        // await queryRunner.query(`CREATE TABLE "users" ("id" uuid PRIMARY KEY DEFAULT gen_random_uuid())`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        // Write the reverse migration here
        // Example:
        // await queryRunner.query(`DROP TABLE "users"`);
    }
}
