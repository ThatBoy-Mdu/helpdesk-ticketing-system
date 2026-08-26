import { MigrationInterface, QueryRunner } from 'typeorm';

export class InitialSchema1787175550109
  implements MigrationInterface
{
  name = 'InitialSchema1787175550109';

  public async up(
    queryRunner: QueryRunner,
  ): Promise<void> {
    // 1. Create categories table
    await queryRunner.query(`
      CREATE TABLE "categories" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "name" character varying(100) NOT NULL,
        "description" text,
        "isActive" boolean NOT NULL DEFAULT true,
        "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
        "updatedAt" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "UQ_categories_name"
          UNIQUE ("name"),
        CONSTRAINT "PK_categories_id"
          PRIMARY KEY ("id")
      )
    `);

    // 2. Create categories from existing ticket category values
    await queryRunner.query(`
      INSERT INTO "categories" ("name")
      SELECT DISTINCT "category"
      FROM "tickets"
      WHERE "category" IS NOT NULL
        AND TRIM("category") <> ''
    `);

    // 3. Add the new categoryId column temporarily as nullable
    await queryRunner.query(`
      ALTER TABLE "tickets"
      ADD "categoryId" uuid
    `);

    // 4. Connect existing tickets to their categories
    await queryRunner.query(`
      UPDATE "tickets" AS ticket
      SET "categoryId" = category.id
      FROM "categories" AS category
      WHERE category.name = ticket.category
    `);

    // 5. Make sure every existing ticket received a category
    const missingCategories =
      await queryRunner.query(`
        SELECT COUNT(*)::int AS count
        FROM "tickets"
        WHERE "categoryId" IS NULL
      `);

    if (missingCategories[0].count > 0) {
      throw new Error(
        'Migration failed: some tickets could not be assigned to a category',
      );
    }

    // 6. categoryId can now safely become NOT NULL
    await queryRunner.query(`
      ALTER TABLE "tickets"
      ALTER COLUMN "categoryId" SET NOT NULL
    `);

    // 7. Add the foreign key
    await queryRunner.query(`
      ALTER TABLE "tickets"
      ADD CONSTRAINT "FK_tickets_category"
      FOREIGN KEY ("categoryId")
      REFERENCES "categories"("id")
      ON DELETE RESTRICT
      ON UPDATE NO ACTION
    `);

    // 8. Remove the old string category column
    await queryRunner.query(`
      ALTER TABLE "tickets"
      DROP COLUMN "category"
    `);
  }

  public async down(
    queryRunner: QueryRunner,
  ): Promise<void> {
    // Restore the old string category column
    await queryRunner.query(`
      ALTER TABLE "tickets"
      ADD "category" character varying(100)
    `);

    // Restore category names from the relationship
    await queryRunner.query(`
      UPDATE "tickets" AS ticket
      SET "category" = category.name
      FROM "categories" AS category
      WHERE category.id = ticket."categoryId"
    `);

    // Remove foreign key
    await queryRunner.query(`
      ALTER TABLE "tickets"
      DROP CONSTRAINT "FK_tickets_category"
    `);

    // Remove categoryId
    await queryRunner.query(`
      ALTER TABLE "tickets"
      DROP COLUMN "categoryId"
    `);

    // Remove categories
    await queryRunner.query(`
      DROP TABLE "categories"
    `);
  }
}