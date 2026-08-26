import { MigrationInterface, QueryRunner } from "typeorm";

export class InitialSchema1786544640679 implements MigrationInterface {
    name = 'InitialSchema1786544640679'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "ticket_attachments" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "ticketId" uuid NOT NULL, "uploadedById" uuid NOT NULL, "originalName" character varying(255) NOT NULL, "storedName" character varying(255) NOT NULL, "filePath" character varying(500) NOT NULL, "mimeType" character varying(100) NOT NULL, "size" bigint NOT NULL, "createdAt" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "PK_7e5011f87f95e78fe4bd7d982a3" PRIMARY KEY ("id"))`);
        await queryRunner.query(`ALTER TABLE "ticket_attachments" ADD CONSTRAINT "FK_56b2e0448dbbd5e8d50c96fe910" FOREIGN KEY ("ticketId") REFERENCES "tickets"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "ticket_attachments" ADD CONSTRAINT "FK_13333dac9f7f411707ea6236c7a" FOREIGN KEY ("uploadedById") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "ticket_attachments" DROP CONSTRAINT "FK_13333dac9f7f411707ea6236c7a"`);
        await queryRunner.query(`ALTER TABLE "ticket_attachments" DROP CONSTRAINT "FK_56b2e0448dbbd5e8d50c96fe910"`);
        await queryRunner.query(`DROP TABLE "ticket_attachments"`);
    }

}
