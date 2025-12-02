-- Database generated with pgModeler (PostgreSQL Database Modeler).
-- pgModeler version: 1.2.0-beta
-- PostgreSQL version: 17.0
-- Project Site: pgmodeler.io
-- Model Author: ---

-- Database creation must be performed outside a multi lined SQL file. 
-- These commands were put in this file only as a convenience.
-- 
-- object: exs | type: DATABASE --
-- DROP DATABASE IF EXISTS exs;
CREATE DATABASE exs;
-- ddl-end --


-- object: exs | type: SCHEMA --
-- DROP SCHEMA IF EXISTS exs CASCADE;
CREATE SCHEMA exs;
-- ddl-end --
ALTER SCHEMA exs OWNER TO postgres;
-- ddl-end --

SET search_path TO pg_catalog,public,exs;
-- ddl-end --

-- object: exs.payment_type | type: TYPE --
-- DROP TYPE IF EXISTS exs.payment_type CASCADE;
CREATE TYPE exs.payment_type AS
ENUM ('oms','budget','other');
-- ddl-end --
ALTER TYPE exs.payment_type OWNER TO postgres;
-- ddl-end --

-- object: exs.patient | type: TABLE --
-- DROP TABLE IF EXISTS exs.patient CASCADE;
CREATE TABLE exs.patient (
	id serial NOT NULL,
	first_name varchar(64),
	last_name varchar(64) NOT NULL,
	patronymic varchar(64),
	birthdate date,
	police varchar(16),
	"SNILS" varchar(11),
	CONSTRAINT patient_pk PRIMARY KEY (id)
);
-- ddl-end --
ALTER TABLE exs.patient OWNER TO postgres;
-- ddl-end --

-- object: exs.request_for_selection | type: TABLE --
-- DROP TABLE IF EXISTS exs.request_for_selection CASCADE;
CREATE TABLE exs.request_for_selection (
	id serial NOT NULL,
	comment text,
	date_receipt date DEFAULT CURRENT_DATE,
	date_to_send date DEFAULT CURRENT_DATE + INTERVAL '7' day,
	id_smo integer,
	CONSTRAINT sets_pk PRIMARY KEY (id)
);
-- ddl-end --
ALTER TABLE exs.request_for_selection OWNER TO postgres;
-- ddl-end --

-- object: exs.smo | type: TABLE --
-- DROP TABLE IF EXISTS exs.smo CASCADE;
CREATE TABLE exs.smo (
	id serial NOT NULL,
	code smallint,
	name text,
	CONSTRAINT smo_pk PRIMARY KEY (id)
);
-- ddl-end --
ALTER TABLE exs.smo OWNER TO postgres;
-- ddl-end --

-- object: smo_fk | type: CONSTRAINT --
-- ALTER TABLE exs.request_for_selection DROP CONSTRAINT IF EXISTS smo_fk CASCADE;
ALTER TABLE exs.request_for_selection ADD CONSTRAINT smo_fk FOREIGN KEY (id_smo)
REFERENCES exs.smo (id) MATCH FULL
ON DELETE SET NULL ON UPDATE CASCADE;
-- ddl-end --

-- object: exs.result | type: TYPE --
-- DROP TYPE IF EXISTS exs.result CASCADE;
CREATE TYPE exs.result AS
ENUM ('died','discharged','transferred');
-- ddl-end --
ALTER TYPE exs.result OWNER TO postgres;
-- ddl-end --

-- object: exs.retention_status | type: TYPE --
-- DROP TYPE IF EXISTS exs.retention_status CASCADE;
CREATE TYPE exs.retention_status AS
ENUM ('withheld','disputed','challenge');
-- ddl-end --
ALTER TYPE exs.retention_status OWNER TO postgres;
-- ddl-end --

-- object: exs.retention | type: TABLE --
-- DROP TABLE IF EXISTS exs.retention CASCADE;
CREATE TABLE exs.retention (
	id serial NOT NULL,
	comment text,
	id_mek integer,
	status exs.retention_status,
	CONSTRAINT retention_pk PRIMARY KEY (id)
);
-- ddl-end --
ALTER TABLE exs.retention OWNER TO postgres;
-- ddl-end --

-- object: exs.mek | type: TABLE --
-- DROP TABLE IF EXISTS exs.mek CASCADE;
CREATE TABLE exs.mek (
	id serial NOT NULL,
	mee_number text,
	mee_date date,
	id_smo integer,
	CONSTRAINT mek_pk PRIMARY KEY (id)
);
-- ddl-end --
ALTER TABLE exs.mek OWNER TO postgres;
-- ddl-end --

-- object: mek_fk | type: CONSTRAINT --
-- ALTER TABLE exs.retention DROP CONSTRAINT IF EXISTS mek_fk CASCADE;
ALTER TABLE exs.retention ADD CONSTRAINT mek_fk FOREIGN KEY (id_mek)
REFERENCES exs.mek (id) MATCH FULL
ON DELETE SET NULL ON UPDATE CASCADE;
-- ddl-end --

-- object: smo_fk | type: CONSTRAINT --
-- ALTER TABLE exs.mek DROP CONSTRAINT IF EXISTS smo_fk CASCADE;
ALTER TABLE exs.mek ADD CONSTRAINT smo_fk FOREIGN KEY (id_smo)
REFERENCES exs.smo (id) MATCH FULL
ON DELETE SET NULL ON UPDATE CASCADE;
-- ddl-end --

-- object: exs.medhistory | type: TABLE --
-- DROP TABLE IF EXISTS exs.medhistory CASCADE;
CREATE TABLE exs.medhistory (
	id serial NOT NULL,
	number text NOT NULL,
	date_in date,
	date_out date,
	ds text,
	history_comment text,
	id_patient integer,
	payment_type exs.payment_type,
	result exs.result,
	id_retention integer,
	last_movement integer,
	CONSTRAINT history_pk PRIMARY KEY (id)
);
-- ddl-end --
ALTER TABLE exs.medhistory OWNER TO postgres;
-- ddl-end --

-- object: exs.medhistory_movement | type: TABLE --
-- DROP TABLE IF EXISTS exs.medhistory_movement CASCADE;
CREATE TABLE exs.medhistory_movement (
	id serial NOT NULL,
	id_medhistory integer,
	date date DEFAULT CURRENT_DATE,
	comment text,
	subject text NOT NULL DEFAULT 'stat',
	change_at date NOT NULL DEFAULT CURRENT_DATE,
	previous_movement integer,
	CONSTRAINT medhistory_movement_pk PRIMARY KEY (id)
);
-- ddl-end --
ALTER TABLE exs.medhistory_movement OWNER TO postgres;
-- ddl-end --

-- object: patient_fk | type: CONSTRAINT --
-- ALTER TABLE exs.medhistory DROP CONSTRAINT IF EXISTS patient_fk CASCADE;
ALTER TABLE exs.medhistory ADD CONSTRAINT patient_fk FOREIGN KEY (id_patient)
REFERENCES exs.patient (id) MATCH FULL
ON DELETE SET NULL ON UPDATE CASCADE;
-- ddl-end --

-- object: retention_fk | type: CONSTRAINT --
-- ALTER TABLE exs.medhistory DROP CONSTRAINT IF EXISTS retention_fk CASCADE;
ALTER TABLE exs.medhistory ADD CONSTRAINT retention_fk FOREIGN KEY (id_retention)
REFERENCES exs.retention (id) MATCH FULL
ON DELETE SET NULL ON UPDATE CASCADE;
-- ddl-end --

-- object: medhistory_uq | type: CONSTRAINT --
-- ALTER TABLE exs.medhistory DROP CONSTRAINT IF EXISTS medhistory_uq CASCADE;
ALTER TABLE exs.medhistory ADD CONSTRAINT medhistory_uq UNIQUE (id_retention);
-- ddl-end --

-- object: medhistory_fk | type: CONSTRAINT --
-- ALTER TABLE exs.medhistory_movement DROP CONSTRAINT IF EXISTS medhistory_fk CASCADE;
ALTER TABLE exs.medhistory_movement ADD CONSTRAINT medhistory_fk FOREIGN KEY (id_medhistory)
REFERENCES exs.medhistory (id) MATCH FULL
ON DELETE SET NULL ON UPDATE CASCADE;
-- ddl-end --

-- object: exs.patient_is_parent_of_patient1 | type: TABLE --
-- DROP TABLE IF EXISTS exs.patient_is_parent_of_patient1 CASCADE;
CREATE TABLE exs.patient_is_parent_of_patient1 (
	id_patient integer NOT NULL,
	id_patient1 integer NOT NULL,
	CONSTRAINT patient_is_parent_of_patient1_pk PRIMARY KEY (id_patient,id_patient1)
);
-- ddl-end --

-- object: patient_fk | type: CONSTRAINT --
-- ALTER TABLE exs.patient_is_parent_of_patient1 DROP CONSTRAINT IF EXISTS patient_fk CASCADE;
ALTER TABLE exs.patient_is_parent_of_patient1 ADD CONSTRAINT patient_fk FOREIGN KEY (id_patient)
REFERENCES exs.patient (id) MATCH FULL
ON DELETE RESTRICT ON UPDATE CASCADE;
-- ddl-end --

-- object: patient_fk1 | type: CONSTRAINT --
-- ALTER TABLE exs.patient_is_parent_of_patient1 DROP CONSTRAINT IF EXISTS patient_fk1 CASCADE;
ALTER TABLE exs.patient_is_parent_of_patient1 ADD CONSTRAINT patient_fk1 FOREIGN KEY (id_patient1)
REFERENCES exs.patient (id) MATCH FULL
ON DELETE RESTRICT ON UPDATE CASCADE;
-- ddl-end --

-- object: exs."KSG" | type: TABLE --
-- DROP TABLE IF EXISTS exs."KSG" CASCADE;
CREATE TABLE exs."KSG" (
	id serial NOT NULL,
	code text NOT NULL,
	name text,
	CONSTRAINT "KSG_pk" PRIMARY KEY (id)
);
-- ddl-end --
ALTER TABLE exs."KSG" OWNER TO postgres;
-- ddl-end --

-- object: exs.medhistory_requests | type: TABLE --
-- DROP TABLE IF EXISTS exs.medhistory_requests CASCADE;
CREATE TABLE exs.medhistory_requests (
	sent integer,
	return integer,
	id_request_for_selection integer NOT NULL,
	id_medhistory integer NOT NULL,
	CONSTRAINT different_movements CHECK (sent <> return),
	CONSTRAINT medhistory_requests_pk PRIMARY KEY (id_request_for_selection,id_medhistory)
);
-- ddl-end --

-- object: request_for_selection_fk | type: CONSTRAINT --
-- ALTER TABLE exs.medhistory_requests DROP CONSTRAINT IF EXISTS request_for_selection_fk CASCADE;
ALTER TABLE exs.medhistory_requests ADD CONSTRAINT request_for_selection_fk FOREIGN KEY (id_request_for_selection)
REFERENCES exs.request_for_selection (id) MATCH FULL
ON DELETE CASCADE ON UPDATE CASCADE;
-- ddl-end --

-- object: medhistory_fk | type: CONSTRAINT --
-- ALTER TABLE exs.medhistory_requests DROP CONSTRAINT IF EXISTS medhistory_fk CASCADE;
ALTER TABLE exs.medhistory_requests ADD CONSTRAINT medhistory_fk FOREIGN KEY (id_medhistory)
REFERENCES exs.medhistory (id) MATCH FULL
ON DELETE CASCADE ON UPDATE CASCADE;
-- ddl-end --

-- object: last_movement_fk | type: CONSTRAINT --
-- ALTER TABLE exs.medhistory DROP CONSTRAINT IF EXISTS last_movement_fk CASCADE;
ALTER TABLE exs.medhistory ADD CONSTRAINT last_movement_fk FOREIGN KEY (last_movement)
REFERENCES exs.medhistory_movement (id) MATCH SIMPLE
ON DELETE SET NULL ON UPDATE CASCADE;
-- ddl-end --

-- object: previous_movement_fk | type: CONSTRAINT --
-- ALTER TABLE exs.medhistory_movement DROP CONSTRAINT IF EXISTS previous_movement_fk CASCADE;
ALTER TABLE exs.medhistory_movement ADD CONSTRAINT previous_movement_fk FOREIGN KEY (previous_movement)
REFERENCES exs.medhistory_movement (id) MATCH SIMPLE
ON DELETE SET NULL ON UPDATE CASCADE;
-- ddl-end --

-- object: sent_movement | type: CONSTRAINT --
-- ALTER TABLE exs.medhistory_requests DROP CONSTRAINT IF EXISTS sent_movement CASCADE;
ALTER TABLE exs.medhistory_requests ADD CONSTRAINT sent_movement FOREIGN KEY (sent)
REFERENCES exs.medhistory_movement (id) MATCH SIMPLE
ON DELETE SET NULL ON UPDATE CASCADE;
-- ddl-end --

-- object: return_movement | type: CONSTRAINT --
-- ALTER TABLE exs.medhistory_requests DROP CONSTRAINT IF EXISTS return_movement CASCADE;
ALTER TABLE exs.medhistory_requests ADD CONSTRAINT return_movement FOREIGN KEY (return)
REFERENCES exs.medhistory_movement (id) MATCH SIMPLE
ON DELETE SET NULL ON UPDATE CASCADE;
-- ddl-end --
