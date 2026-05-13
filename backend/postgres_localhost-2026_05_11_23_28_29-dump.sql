--
-- PostgreSQL database dump
--

\restrict jd0H8pOgQOHA4SxBf0wybDRqtHmPGUyQUqMQVXUalQoiCgGf7wBJOm7Bi5sKy8p

-- Dumped from database version 18.3
-- Dumped by pg_dump version 18.3

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET transaction_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

--
-- Name: public; Type: SCHEMA; Schema: -; Owner: postgres
--

-- *not* creating schema, since initdb creates it


ALTER SCHEMA public OWNER TO postgres;

--
-- Name: SCHEMA public; Type: COMMENT; Schema: -; Owner: postgres
--

COMMENT ON SCHEMA public IS '';


--
-- Name: pg_trgm; Type: EXTENSION; Schema: -; Owner: -
--

CREATE EXTENSION IF NOT EXISTS pg_trgm WITH SCHEMA public;


--
-- Name: EXTENSION pg_trgm; Type: COMMENT; Schema: -; Owner: 
--

COMMENT ON EXTENSION pg_trgm IS 'text similarity measurement and index searching based on trigrams';


--
-- Name: unaccent; Type: EXTENSION; Schema: -; Owner: -
--

CREATE EXTENSION IF NOT EXISTS unaccent WITH SCHEMA public;


--
-- Name: EXTENSION unaccent; Type: COMMENT; Schema: -; Owner: 
--

COMMENT ON EXTENSION unaccent IS 'text search dictionary that removes accents';


--
-- Name: uuid-ossp; Type: EXTENSION; Schema: -; Owner: -
--

CREATE EXTENSION IF NOT EXISTS "uuid-ossp" WITH SCHEMA public;


--
-- Name: EXTENSION "uuid-ossp"; Type: COMMENT; Schema: -; Owner: 
--

COMMENT ON EXTENSION "uuid-ossp" IS 'generate universally unique identifiers (UUIDs)';


--
-- Name: payment_status; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public.payment_status AS ENUM (
    'unpaid',
    'paid',
    'refunded',
    'failed'
);


ALTER TYPE public.payment_status OWNER TO postgres;

--
-- Name: generate_order_code(); Type: FUNCTION; Schema: public; Owner: postgres
--

CREATE FUNCTION public.generate_order_code() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
BEGIN
  NEW.order_code := 'ORD-' || TO_CHAR(NOW(), 'YYYYMMDD') || '-' ||
                    LPAD(NEXTVAL('order_seq')::TEXT, 4, '0');
  RETURN NEW;
END;
$$;


ALTER FUNCTION public.generate_order_code() OWNER TO postgres;

--
-- Name: trigger_set_updated_at(); Type: FUNCTION; Schema: public; Owner: postgres
--

CREATE FUNCTION public.trigger_set_updated_at() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;


ALTER FUNCTION public.trigger_set_updated_at() OWNER TO postgres;

--
-- Name: update_product_search_vector(); Type: FUNCTION; Schema: public; Owner: postgres
--

CREATE FUNCTION public.update_product_search_vector() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
BEGIN
  NEW.search_vector := to_tsvector(
    'pg_catalog.simple',
    unaccent(COALESCE(NEW.name, '')) || ' ' ||
    unaccent(COALESCE(NEW.description, '')) || ' ' ||
    COALESCE(array_to_string(NEW.tags, ' '), '')
  );
  RETURN NEW;
END;
$$;


ALTER FUNCTION public.update_product_search_vector() OWNER TO postgres;

SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: activities; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.activities (
    id integer NOT NULL,
    code character varying(100),
    name character varying(255),
    description text,
    start_date timestamp without time zone,
    end_date timestamp without time zone,
    location character varying(255),
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    created_by integer,
    modified_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    modified_by integer,
    activity_type character varying(50),
    organizer character varying(255),
    max_participants integer,
    current_participants integer DEFAULT 0,
    status character varying(20) DEFAULT 'planned'::character varying,
    is_required boolean DEFAULT false,
    images text,
    documents text,
    ctxh_point integer DEFAULT 0,
    CONSTRAINT chk_activities_status CHECK (((status)::text = ANY (ARRAY[('planned'::character varying)::text, ('ongoing'::character varying)::text, ('completed'::character varying)::text, ('cancelled'::character varying)::text]))),
    CONSTRAINT chk_activities_type CHECK (((activity_type IS NULL) OR ((activity_type)::text = ANY (ARRAY[('tinh-nguyen'::character varying)::text, ('hoc-tap'::character varying)::text, ('the-thao'::character varying)::text, ('van-hoa'::character varying)::text, ('thi-dua'::character varying)::text, ('khac'::character varying)::text]))))
);


ALTER TABLE public.activities OWNER TO postgres;

--
-- Name: activities_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.activities_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.activities_id_seq OWNER TO postgres;

--
-- Name: activities_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.activities_id_seq OWNED BY public.activities.id;


--
-- Name: addresses; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.addresses (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    user_id uuid NOT NULL,
    full_name character varying(255) NOT NULL,
    phone character varying(20) NOT NULL,
    province character varying(100) NOT NULL,
    district character varying(100) NOT NULL,
    ward character varying(100) NOT NULL,
    street text NOT NULL,
    is_default boolean DEFAULT false NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.addresses OWNER TO postgres;

--
-- Name: audit_logs; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.audit_logs (
    id integer NOT NULL,
    member_id integer,
    action character varying(255),
    detail text,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP
);


ALTER TABLE public.audit_logs OWNER TO postgres;

--
-- Name: audit_logs_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.audit_logs_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.audit_logs_id_seq OWNER TO postgres;

--
-- Name: audit_logs_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.audit_logs_id_seq OWNED BY public.audit_logs.id;


--
-- Name: cohorts; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.cohorts (
    id integer NOT NULL,
    code character varying(50) NOT NULL,
    name character varying(255) NOT NULL,
    start_year integer NOT NULL,
    end_year integer,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    created_by integer,
    modified_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    modified_by integer
);


ALTER TABLE public.cohorts OWNER TO postgres;

--
-- Name: cohorts_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.cohorts_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.cohorts_id_seq OWNER TO postgres;

--
-- Name: cohorts_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.cohorts_id_seq OWNED BY public.cohorts.id;


--
-- Name: content_introducts; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.content_introducts (
    id integer NOT NULL,
    title character varying(255),
    content text,
    image_url text,
    status integer DEFAULT 1,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    created_by integer,
    modified_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    modified_by integer,
    meta_title character varying(255),
    meta_description text,
    meta_keywords text,
    is_active boolean DEFAULT true
);


ALTER TABLE public.content_introducts OWNER TO postgres;

--
-- Name: content_introducts_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.content_introducts_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.content_introducts_id_seq OWNER TO postgres;

--
-- Name: content_introducts_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.content_introducts_id_seq OWNED BY public.content_introducts.id;


--
-- Name: file_uploads; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.file_uploads (
    id integer NOT NULL,
    member_id integer,
    file_name character varying(255),
    file_url text,
    file_type character varying(100),
    file_size bigint,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    created_by integer,
    branch_id integer,
    description text,
    uploaded_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    uploaded_by integer
);


ALTER TABLE public.file_uploads OWNER TO postgres;

--
-- Name: file_uploads_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.file_uploads_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.file_uploads_id_seq OWNER TO postgres;

--
-- Name: file_uploads_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.file_uploads_id_seq OWNED BY public.file_uploads.id;


--
-- Name: keys; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.keys (
    id integer NOT NULL,
    member_id integer,
    public_key text,
    private_key text,
    refresh_token text,
    refresh_tokens_used text,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    modified_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    token text,
    is_revoke boolean DEFAULT false,
    is_use boolean DEFAULT false,
    expires timestamp without time zone,
    updated_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    is_active boolean DEFAULT true
);


ALTER TABLE public.keys OWNER TO postgres;

--
-- Name: keys_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.keys_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.keys_id_seq OWNER TO postgres;

--
-- Name: keys_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.keys_id_seq OWNED BY public.keys.id;


--
-- Name: member_reviews; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.member_reviews (
    id integer NOT NULL,
    member_id integer,
    review_type character varying(50),
    title character varying(255),
    description text,
    point integer,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    created_by integer
);


ALTER TABLE public.member_reviews OWNER TO postgres;

--
-- Name: member_reviews_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.member_reviews_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.member_reviews_id_seq OWNER TO postgres;

--
-- Name: member_reviews_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.member_reviews_id_seq OWNED BY public.member_reviews.id;


--
-- Name: member_roles; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.member_roles (
    id integer NOT NULL,
    role_id integer,
    member_id integer,
    assigned_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP
);


ALTER TABLE public.member_roles OWNER TO postgres;

--
-- Name: member_roles_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.member_roles_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.member_roles_id_seq OWNER TO postgres;

--
-- Name: member_roles_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.member_roles_id_seq OWNED BY public.member_roles.id;


--
-- Name: member_tokens; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.member_tokens (
    id integer NOT NULL,
    member_id integer,
    name character varying(100),
    login_provider text,
    value text,
    modified_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP
);


ALTER TABLE public.member_tokens OWNER TO postgres;

--
-- Name: member_tokens_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.member_tokens_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.member_tokens_id_seq OWNER TO postgres;

--
-- Name: member_tokens_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.member_tokens_id_seq OWNED BY public.member_tokens.id;


--
-- Name: news; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.news (
    id integer NOT NULL,
    title character varying(255) NOT NULL,
    article_url text NOT NULL,
    image_url text,
    status boolean DEFAULT true,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    created_by integer,
    modified_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    modified_by integer
);


ALTER TABLE public.news OWNER TO postgres;

--
-- Name: news_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.news_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.news_id_seq OWNER TO postgres;

--
-- Name: news_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.news_id_seq OWNED BY public.news.id;


--
-- Name: order_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.order_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.order_seq OWNER TO postgres;

--
-- Name: permissions; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.permissions (
    id integer NOT NULL,
    name character varying(100),
    description text,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    created_by integer,
    modified_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    modified_by integer
);


ALTER TABLE public.permissions OWNER TO postgres;

--
-- Name: permissions_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.permissions_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.permissions_id_seq OWNER TO postgres;

--
-- Name: permissions_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.permissions_id_seq OWNED BY public.permissions.id;


--
-- Name: product_images; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.product_images (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    product_id uuid NOT NULL,
    url text NOT NULL,
    alt_text character varying(255),
    sort_order integer DEFAULT 0 NOT NULL,
    is_primary boolean DEFAULT false NOT NULL
);


ALTER TABLE public.product_images OWNER TO postgres;

--
-- Name: refresh_tokens; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.refresh_tokens (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    user_id uuid NOT NULL,
    token_hash character varying(255) NOT NULL,
    expires_at timestamp with time zone NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.refresh_tokens OWNER TO postgres;

--
-- Name: role_permissions; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.role_permissions (
    id integer NOT NULL,
    role_id integer,
    permission_id integer,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP
);


ALTER TABLE public.role_permissions OWNER TO postgres;

--
-- Name: role_permissions_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.role_permissions_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.role_permissions_id_seq OWNER TO postgres;

--
-- Name: role_permissions_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.role_permissions_id_seq OWNED BY public.role_permissions.id;


--
-- Name: roles; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.roles (
    id integer NOT NULL,
    name character varying(100),
    description text,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    created_by integer,
    modified_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    modified_by integer
);


ALTER TABLE public.roles OWNER TO postgres;

--
-- Name: roles_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.roles_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.roles_id_seq OWNER TO postgres;

--
-- Name: roles_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.roles_id_seq OWNED BY public.roles.id;


--
-- Name: slider_banners; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.slider_banners (
    id integer NOT NULL,
    title character varying(255),
    description text,
    image_url text,
    redirect_url text,
    order_no integer DEFAULT 0,
    status integer DEFAULT 1,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    created_by integer,
    modified_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    modified_by integer,
    code character varying(100),
    name character varying(100),
    image character varying(255),
    display_order integer DEFAULT 0
);


ALTER TABLE public.slider_banners OWNER TO postgres;

--
-- Name: slider_banners_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.slider_banners_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.slider_banners_id_seq OWNER TO postgres;

--
-- Name: slider_banners_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.slider_banners_id_seq OWNED BY public.slider_banners.id;


--
-- Name: variant_attribute_values; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.variant_attribute_values (
    variant_id uuid NOT NULL,
    attribute_value_id uuid NOT NULL
);


ALTER TABLE public.variant_attribute_values OWNER TO postgres;

--
-- Name: youth_union_branches; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.youth_union_branches (
    id integer NOT NULL,
    cohort_id integer NOT NULL,
    code character varying(50) NOT NULL,
    name character varying(255) NOT NULL,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    created_by integer,
    modified_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    modified_by integer,
    description text,
    established_date date,
    status smallint DEFAULT 1,
    president_id integer,
    secretary_id integer,
    vice_secretary_id integer,
    secretary character varying(255),
    vice_secretary character varying(255)
);


ALTER TABLE public.youth_union_branches OWNER TO postgres;

--
-- Name: youth_union_branches_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.youth_union_branches_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.youth_union_branches_id_seq OWNER TO postgres;

--
-- Name: youth_union_branches_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.youth_union_branches_id_seq OWNED BY public.youth_union_branches.id;


--
-- Name: youth_union_member_activity_map; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.youth_union_member_activity_map (
    id integer NOT NULL,
    activity_id integer NOT NULL,
    member_id integer NOT NULL,
    code character varying(100),
    checking_attendence integer DEFAULT 0,
    check_in timestamp without time zone,
    check_out timestamp without time zone,
    approval_status character varying(20) DEFAULT 'pending'::character varying,
    note text,
    is_archived boolean DEFAULT false,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    modified_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    created_by integer,
    modified_by integer,
    branch_id integer,
    attendance_status integer DEFAULT 0,
    registered_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT chk_registration_approval_status CHECK (((approval_status)::text = ANY (ARRAY[('pending'::character varying)::text, ('approved'::character varying)::text, ('rejected'::character varying)::text])))
);


ALTER TABLE public.youth_union_member_activity_map OWNER TO postgres;

--
-- Name: youth_union_member_activity_map_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.youth_union_member_activity_map_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.youth_union_member_activity_map_id_seq OWNER TO postgres;

--
-- Name: youth_union_member_activity_map_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.youth_union_member_activity_map_id_seq OWNED BY public.youth_union_member_activity_map.id;


--
-- Name: youth_union_member_activity_maps; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.youth_union_member_activity_maps (
    id integer NOT NULL,
    member_id integer,
    activity_id integer,
    code character varying(100),
    check_in timestamp without time zone,
    check_out timestamp without time zone,
    checking_attendence integer,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    created_by integer,
    modified_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    modified_by integer
);


ALTER TABLE public.youth_union_member_activity_maps OWNER TO postgres;

--
-- Name: youth_union_member_activity_maps_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.youth_union_member_activity_maps_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.youth_union_member_activity_maps_id_seq OWNER TO postgres;

--
-- Name: youth_union_member_activity_maps_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.youth_union_member_activity_maps_id_seq OWNED BY public.youth_union_member_activity_maps.id;


--
-- Name: youth_union_member_branch_history; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.youth_union_member_branch_history (
    id integer NOT NULL,
    branch_id integer NOT NULL,
    member_id integer NOT NULL,
    "position" character varying(255),
    start_date date,
    end_date date,
    status character varying(50),
    note text,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    created_by integer,
    modified_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    modified_by integer
);


ALTER TABLE public.youth_union_member_branch_history OWNER TO postgres;

--
-- Name: youth_union_member_branch_history_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.youth_union_member_branch_history_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.youth_union_member_branch_history_id_seq OWNER TO postgres;

--
-- Name: youth_union_member_branch_history_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.youth_union_member_branch_history_id_seq OWNED BY public.youth_union_member_branch_history.id;


--
-- Name: youth_union_members; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.youth_union_members (
    id integer NOT NULL,
    code character varying(50) NOT NULL,
    full_name character varying(255) NOT NULL,
    gender boolean,
    date_of_birth date,
    join_date date,
    "position" character varying(255),
    status integer,
    note text,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    created_by integer,
    modified_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    modified_by integer,
    user_name character varying(100),
    email character varying(255),
    password_hash character varying(512),
    phone_number character varying(15),
    is_email_confirmed boolean DEFAULT false,
    avatar_url text,
    address text,
    student_code character varying(50),
    facebook_url text,
    zalo character varying(100)
);


ALTER TABLE public.youth_union_members OWNER TO postgres;

--
-- Name: youth_union_members_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.youth_union_members_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.youth_union_members_id_seq OWNER TO postgres;

--
-- Name: youth_union_members_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.youth_union_members_id_seq OWNED BY public.youth_union_members.id;


--
-- Name: activities id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.activities ALTER COLUMN id SET DEFAULT nextval('public.activities_id_seq'::regclass);


--
-- Name: audit_logs id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.audit_logs ALTER COLUMN id SET DEFAULT nextval('public.audit_logs_id_seq'::regclass);


--
-- Name: cohorts id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.cohorts ALTER COLUMN id SET DEFAULT nextval('public.cohorts_id_seq'::regclass);


--
-- Name: content_introducts id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.content_introducts ALTER COLUMN id SET DEFAULT nextval('public.content_introducts_id_seq'::regclass);


--
-- Name: file_uploads id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.file_uploads ALTER COLUMN id SET DEFAULT nextval('public.file_uploads_id_seq'::regclass);


--
-- Name: keys id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.keys ALTER COLUMN id SET DEFAULT nextval('public.keys_id_seq'::regclass);


--
-- Name: member_reviews id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.member_reviews ALTER COLUMN id SET DEFAULT nextval('public.member_reviews_id_seq'::regclass);


--
-- Name: member_roles id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.member_roles ALTER COLUMN id SET DEFAULT nextval('public.member_roles_id_seq'::regclass);


--
-- Name: member_tokens id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.member_tokens ALTER COLUMN id SET DEFAULT nextval('public.member_tokens_id_seq'::regclass);


--
-- Name: news id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.news ALTER COLUMN id SET DEFAULT nextval('public.news_id_seq'::regclass);


--
-- Name: permissions id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.permissions ALTER COLUMN id SET DEFAULT nextval('public.permissions_id_seq'::regclass);


--
-- Name: role_permissions id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.role_permissions ALTER COLUMN id SET DEFAULT nextval('public.role_permissions_id_seq'::regclass);


--
-- Name: roles id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.roles ALTER COLUMN id SET DEFAULT nextval('public.roles_id_seq'::regclass);


--
-- Name: slider_banners id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.slider_banners ALTER COLUMN id SET DEFAULT nextval('public.slider_banners_id_seq'::regclass);


--
-- Name: youth_union_branches id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.youth_union_branches ALTER COLUMN id SET DEFAULT nextval('public.youth_union_branches_id_seq'::regclass);


--
-- Name: youth_union_member_activity_map id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.youth_union_member_activity_map ALTER COLUMN id SET DEFAULT nextval('public.youth_union_member_activity_map_id_seq'::regclass);


--
-- Name: youth_union_member_activity_maps id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.youth_union_member_activity_maps ALTER COLUMN id SET DEFAULT nextval('public.youth_union_member_activity_maps_id_seq'::regclass);


--
-- Name: youth_union_member_branch_history id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.youth_union_member_branch_history ALTER COLUMN id SET DEFAULT nextval('public.youth_union_member_branch_history_id_seq'::regclass);


--
-- Name: youth_union_members id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.youth_union_members ALTER COLUMN id SET DEFAULT nextval('public.youth_union_members_id_seq'::regclass);


--
-- Data for Name: activities; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.activities (id, code, name, description, start_date, end_date, location, created_at, created_by, modified_at, modified_by, activity_type, organizer, max_participants, current_participants, status, is_required, images, documents, ctxh_point) FROM stdin;
1	ACT01	Mùa hè xanh 2026	Mô tả hoạt động 1	2026-06-01 00:00:00	2026-06-02 00:00:00	Hội trường A	2026-05-05 18:10:16.444605	\N	2026-05-05 18:10:16.444605	\N	tinh-nguyen	\N	100	0	planned	f	\N	\N	0
2	ACT02	Nghiên cứu khoa học	Mô tả hoạt động 2	2026-06-03 00:00:00	2026-06-04 00:00:00	Hội trường B	2026-05-05 18:10:16.444605	\N	2026-05-05 18:10:16.444605	\N	hoc-tap	\N	50	0	planned	f	\N	\N	0
3	ACT03	Hội thao sinh viên	Mô tả hoạt động 3	2026-06-05 00:00:00	2026-06-06 00:00:00	Sân vận động	2026-05-05 18:10:16.444605	\N	2026-05-05 18:10:16.444605	\N	the-thao	\N	200	0	planned	f	\N	\N	0
4	ACT04	Văn nghệ chào tân	Mô tả hoạt động 4	2026-06-07 00:00:00	2026-06-08 00:00:00	Thư viện	2026-05-05 18:10:16.444605	\N	2026-05-05 18:10:16.444605	\N	van-hoa	\N	30	0	planned	f	\N	\N	0
5	ACT05	Thi đua học tập	Mô tả hoạt động 5	2026-06-09 00:00:00	2026-06-10 00:00:00	Phòng máy	2026-05-05 18:10:16.444605	\N	2026-05-05 18:10:16.444605	\N	thi-dua	\N	40	0	planned	f	\N	\N	0
15	EVENT-1778133237980	Thuc tap su pham	\N	2026-05-06 17:00:00	2026-05-08 17:00:00	Hội trường A1	2026-05-07 05:53:58.409	\N	2026-05-07 05:53:58.409	\N	\N	\N	\N	0	planned	f	\N	\N	1
16	EVENT-1778136647020	Hiến máu nhân đạo	rtfgukeghsl	2026-05-06 21:00:00	2026-05-06 23:00:00	abc	2026-05-07 06:50:49.006	\N	2026-05-07 06:50:49.006	\N	\N	\N	\N	0	planned	f	\N	\N	50
17	EVENT-1778137578109	Công nghệ thông tin 16-04	abcdef	2026-05-14 22:06:00	2026-05-14 23:06:00	Phòng 601-GĐ2	2026-05-07 07:06:20.409	\N	2026-05-07 07:06:20.409	\N	\N	\N	\N	0	planned	f	\N	\N	30
9	EVENT-1778077526817	Từ thiện	\N	2026-05-05 10:00:00	2026-05-22 10:00:00	Hội trường A1	2026-05-06 14:25:26.868	\N	2026-05-07 08:21:43.691	\N	\N	\N	\N	0	planned	f	\N	\N	0
10	EVENT-1778077865407	Ngày trái đất	\N	2026-05-05 10:00:00	2026-05-07 10:00:00	Hội trường A1	2026-05-06 14:31:05.456	\N	2026-05-07 08:22:03.349	\N	\N	\N	\N	0	planned	f	\N	\N	0
11	EVENT-1778078732480	Dọn vệ sinh	\N	2026-05-05 10:00:00	2026-05-14 10:00:00	Hội trường A1	2026-05-06 14:45:32.524	\N	2026-05-07 08:22:28.699	\N	\N	\N	\N	0	planned	f	\N	\N	0
18	EVENT-1778150127269	Mùa hè xanh	\N	2026-05-06 17:00:00	2026-05-08 17:00:00	Hội trường A1	2026-05-07 10:35:27.608	\N	2026-05-07 10:35:27.608	\N	\N	\N	\N	0	planned	f	\N	\N	1
19	EVENT-1778154919970	Công nghệ thông tin 16-03	Cầu lông	2026-05-22 23:07:00	2026-05-23 00:07:00	Sân thể dục	2026-05-07 11:55:22.088	\N	2026-05-07 11:55:22.088	\N	\N	\N	\N	0	planned	f	\N	\N	60
20	VOLUNTEER-1778155181743	Chiến dịch mùa hè xanh	Dọn rác cho thành phố, trồng cây xanh	2026-05-07 21:04:00	2026-05-07 23:06:00	Hà Nội	2026-05-07 11:59:43.544	\N	2026-05-07 11:59:43.544	\N	\N	\N	\N	0	planned	f	\N	\N	40
12	EVENT-1778081959223	Bán hàng thiện nguyện	\N	2026-05-05 10:00:00	2026-05-07 10:00:00	Hội trường A1	2026-05-06 15:39:19.305	\N	2026-05-07 12:01:56.456	\N	\N	\N	\N	0	planned	f	\N	\N	2
13	EVENT-1778128189877	Quyên góp quần áo	\N	2026-05-06 10:00:00	2026-05-08 10:00:00	Hội trường A1	2026-05-07 04:29:49.964	\N	2026-05-07 12:02:15.305	\N	\N	\N	\N	0	planned	f	\N	\N	2
14	EVENT-1778131979786	Tham gia lớp tình nguyện viên	\N	2026-05-06 10:00:00	2026-05-08 10:00:00	Hội trường GĐ1	2026-05-07 05:32:59.838	\N	2026-05-07 12:02:59.06	\N	\N	\N	\N	0	planned	f	\N	\N	2
21	HK1-2025-01	Mua he xanh 2025	Hoat dong tinh nguyen don dep truong hoc	2025-01-15 08:00:00	2025-01-15 17:00:00	San truong DNU	2026-05-10 17:07:26.476166	\N	2026-05-10 17:07:26.476166	\N	tinh-nguyen	Doan khoa CNTT	80	8	completed	t	\N	\N	20
22	HK1-2025-02	Hien mau nhan dao	Hien mau tai benh vien Da Noi	2025-02-20 07:30:00	2025-02-20 11:30:00	Benh vien Da Noi	2026-05-10 17:07:26.476166	\N	2026-05-10 17:07:26.476166	\N	tinh-nguyen	Hoi Chu thap do	60	8	completed	t	\N	\N	30
23	HK1-2025-03	Quy gop sach vo cho tre em	Quyen gop sach vo gui den truong vung kho	2025-03-05 08:00:00	2025-03-05 16:00:00	Hoi truong GD1	2026-05-10 17:07:26.476166	\N	2026-05-10 17:07:26.476166	\N	tinh-nguyen	Doan truong	50	8	completed	f	\N	\N	15
24	HK1-2025-04	Don dep moi truong	Lam sach khu vuc quanh truong	2025-04-10 07:00:00	2025-04-10 11:00:00	Khu vuc xung quanh DNU	2026-05-10 17:07:26.476166	\N	2026-05-10 17:07:26.476166	\N	tinh-nguyen	Doan khoa	40	8	completed	f	\N	\N	10
25	HK1-2025-05	Hoi thao ky nang mem	Ky nang thuyet trinh, lam viec nhom	2025-01-25 13:00:00	2025-01-25 17:00:00	Phong 601-GD2	2026-05-10 17:07:26.476166	\N	2026-05-10 17:07:26.476166	\N	hoc-tap	Khoa CNTT	100	8	completed	t	\N	\N	25
26	HK1-2025-06	Ngay hoi viec lam CNTT	Ket noi sinh vien va doanh nghiep	2025-03-18 08:00:00	2025-03-18 17:00:00	Hoi truong lon A	2026-05-10 17:07:26.476166	\N	2026-05-10 17:07:26.476166	\N	hoc-tap	Khoa CNTT	200	8	completed	t	\N	\N	35
27	HK1-2025-07	Cuoc thi Hackathon 2025	Thi lap trinh 24h	2025-05-10 08:00:00	2025-05-11 08:00:00	Phong may 301	2026-05-10 17:07:26.476166	\N	2026-05-10 17:07:26.476166	\N	hoc-tap	Khoa CNTT	60	8	completed	f	\N	\N	40
28	HK1-2025-08	Giai cau long sinh vien	Thi dau cau long giua cac chi doan	2025-02-10 08:00:00	2025-02-10 17:00:00	San the duc	2026-05-10 17:07:26.476166	\N	2026-05-10 17:07:26.476166	\N	the-thao	Doan khoa	80	8	completed	f	\N	\N	15
29	HK1-2025-09	Hoi thao 26/3	Chao mung ngay thanh lap Doan	2025-03-26 06:00:00	2025-03-26 11:00:00	San van dong DNU	2026-05-10 17:07:26.476166	\N	2026-05-10 17:07:26.476166	\N	the-thao	Doan truong	150	8	completed	t	\N	\N	20
30	HK1-2025-10	Dem nhac sinh vien 2025	Bien dien van nghe chao tan sinh vien	2025-04-20 18:00:00	2025-04-20 21:30:00	Hoi truong lon A	2026-05-10 17:07:26.476166	\N	2026-05-10 17:07:26.476166	\N	van-hoa	Doan khoa	200	8	completed	f	\N	\N	25
31	HK1-2025-11	Trien lam anh 20/11	Tri an thay co nhan ngay nha giao	2025-06-15 08:00:00	2025-06-20 17:00:00	Hanh lang tang 1 GD1	2026-05-10 17:07:26.476166	\N	2026-05-10 17:07:26.476166	\N	van-hoa	Chi doan	50	8	completed	f	\N	\N	10
32	HK1-2025-12	Cuoc thi tai nang CNTT	Tim kiem tai nang lap trinh trong khoa	2025-05-25 08:00:00	2025-05-25 17:00:00	Phong may 201	2026-05-10 17:07:26.476166	\N	2026-05-10 17:07:26.476166	\N	thi-dua	Khoa CNTT	40	8	completed	t	\N	\N	45
33	HK2-2025-01	Chien dich tinh nguyen he 2025	Don dep va lam dep khu vuc nong thon	2025-07-05 07:00:00	2025-07-07 17:00:00	Xa Dong Hoa, Thanh Hoa	2026-05-10 17:07:26.476166	\N	2026-05-10 17:07:26.476166	\N	tinh-nguyen	Doan truong	80	8	completed	t	\N	\N	30
34	HK2-2025-02	Hien mau nhan dao dot 2	Hien mau tai trung tam y te	2025-08-15 07:30:00	2025-08-15 11:30:00	Trung tam y te quan	2026-05-10 17:07:26.476166	\N	2026-05-10 17:07:26.476166	\N	tinh-nguyen	Hoi Chu thap do	50	8	completed	t	\N	\N	30
35	HK2-2025-03	Day hoc cho tre em kho khan	Tham gia day them mien phi	2025-09-10 14:00:00	2025-09-10 17:00:00	Truong THCS Dong Tam	2026-05-10 17:07:26.476166	\N	2026-05-10 17:07:26.476166	\N	tinh-nguyen	Doan truong	30	8	completed	f	\N	\N	20
36	HK2-2025-04	Workshop AI va Machine Learning	Hoi thao ve xu huong cong nghe 2025	2025-07-20 08:00:00	2025-07-20 17:00:00	Phong hoi thao A2	2026-05-10 17:07:26.476166	\N	2026-05-10 17:07:26.476166	\N	hoc-tap	Khoa CNTT	100	8	completed	t	\N	\N	40
37	HK2-2025-05	Thi lap trinh ACM 2025	Cuoc thi lap trinh thuat toan	2025-08-28 08:00:00	2025-08-28 17:00:00	Phong may 302	2026-05-10 17:07:26.476166	\N	2026-05-10 17:07:26.476166	\N	hoc-tap	Khoa CNTT	40	8	completed	t	\N	\N	50
38	HK2-2025-06	Seminar An toan thong tin	Kien thuc ve bao mat mang may tinh	2025-10-15 13:00:00	2025-10-15 17:00:00	Phong 501-GD2	2026-05-10 17:07:26.476166	\N	2026-05-10 17:07:26.476166	\N	hoc-tap	CLB DNU-SEC	80	8	completed	f	\N	\N	20
39	HK2-2025-07	Giai bong da mini	Thi dau bong da giua cac chi doan	2025-09-05 06:30:00	2025-09-05 11:30:00	San the duc DNU	2026-05-10 17:07:26.476166	\N	2026-05-10 17:07:26.476166	\N	the-thao	Doan khoa	100	8	completed	f	\N	\N	15
40	HK2-2025-08	Chay marathon vi moi truong	Chay bo nang cao y thuc bao ve moi truong	2025-10-28 05:30:00	2025-10-28 09:00:00	Cong vien Hoa Binh	2026-05-10 17:07:26.476166	\N	2026-05-10 17:07:26.476166	\N	the-thao	Doan truong	120	8	completed	f	\N	\N	20
41	HK2-2025-09	Dem gala cuoi nam 2025	Gala dinner tong ket nam hoc	2025-12-10 18:00:00	2025-12-10 22:00:00	Hoi truong lon A	2026-05-10 17:07:26.476166	\N	2026-05-10 17:07:26.476166	\N	van-hoa	Doan truong	200	8	completed	f	\N	\N	25
42	HK2-2025-10	Trien lam san pham mon hoc	Trung bay do an cuoi ky sinh vien	2025-11-20 08:00:00	2025-11-22 17:00:00	Hanh lang GD2	2026-05-10 17:07:26.476166	\N	2026-05-10 17:07:26.476166	\N	van-hoa	Khoa CNTT	150	8	completed	f	\N	\N	15
43	HK2-2025-11	Cuoc thi viet essay ve tuong lai	Viet bai luan ve dinh huong nghe nghiep	2025-11-05 00:00:00	2025-11-30 23:59:00	Online	2026-05-10 17:07:26.476166	\N	2026-05-10 17:07:26.476166	\N	thi-dua	Doan khoa	100	8	completed	f	\N	\N	20
44	HK2-2025-12	Hoi thi nen tang so	Cuoc thi su dung cong nghe so trong hoc tap	2025-12-01 08:00:00	2025-12-01 17:00:00	Phong may 401	2026-05-10 17:07:26.476166	\N	2026-05-10 17:07:26.476166	\N	thi-dua	Khoa CNTT	50	8	completed	t	\N	\N	35
\.


--
-- Data for Name: addresses; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.addresses (id, user_id, full_name, phone, province, district, ward, street, is_default, created_at) FROM stdin;
\.


--
-- Data for Name: audit_logs; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.audit_logs (id, member_id, action, detail, created_at) FROM stdin;
\.


--
-- Data for Name: cohorts; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.cohorts (id, code, name, start_year, end_year, created_at, created_by, modified_at, modified_by) FROM stdin;
2	CNTT15	Khoa15	2016	2020	2026-05-05 18:10:16.159138	\N	2026-05-07 06:42:43.2	1
3	CNTT16	Khoa16	2016	2020	2026-05-05 18:10:16.159138	\N	2026-05-07 06:43:02.441	1
4	CNTT19	Khoa19	2016	2020	2026-05-05 18:10:16.159138	\N	2026-05-07 06:43:24.779	1
1	CNTT14	Khoa14	2016	2020	2026-05-05 18:10:16.159138	\N	2026-05-07 13:27:50.714	1
6	CNTT18	Khoa18	2016	2020	2026-05-05 18:10:16.159138	\N	2026-05-07 13:28:10.925	1
5	CNTT13	Khoa13	2016	2020	2026-05-05 18:10:16.159138	\N	2026-05-07 13:28:36.259	1
\.


--
-- Data for Name: content_introducts; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.content_introducts (id, title, content, image_url, status, created_at, created_by, modified_at, modified_by, meta_title, meta_description, meta_keywords, is_active) FROM stdin;
1	Giới thiệu 1	Nội dung 1	\N	1	2026-05-05 18:10:16.675867	\N	2026-05-05 18:10:16.675867	\N	\N	\N	\N	t
2	Giới thiệu 2	Nội dung 2	\N	1	2026-05-05 18:10:16.675867	\N	2026-05-05 18:10:16.675867	\N	\N	\N	\N	t
3	Giới thiệu 3	Nội dung 3	\N	1	2026-05-05 18:10:16.675867	\N	2026-05-05 18:10:16.675867	\N	\N	\N	\N	t
4	Giới thiệu 4	Nội dung 4	\N	1	2026-05-05 18:10:16.675867	\N	2026-05-05 18:10:16.675867	\N	\N	\N	\N	t
5	Giới thiệu 5	Nội dung 5	\N	1	2026-05-05 18:10:16.675867	\N	2026-05-05 18:10:16.675867	\N	\N	\N	\N	t
\.


--
-- Data for Name: file_uploads; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.file_uploads (id, member_id, file_name, file_url, file_type, file_size, created_at, created_by, branch_id, description, uploaded_at, uploaded_by) FROM stdin;
1	\N	Screenshot 2026-04-19 114748.png	http://localhost:3052/uploads/news/1778073195205-ttsgzl-Screenshot_2026_04_19_114748_large.jpg	\N	\N	2026-05-06 13:13:15.35944	\N	\N	\N	2026-05-06 13:13:15.346	\N
2	\N	Screenshot 2026-04-20 090646.png	http://localhost:3052/uploads/news/1778073396974-qo2gv-Screenshot_2026_04_20_090646_large.jpg	\N	\N	2026-05-06 13:16:40.142049	\N	\N	\N	2026-05-06 13:16:40.128	\N
3	\N	Screenshot 2026-05-02 at 09.23.43.png	http://localhost:3052/uploads/activity-documents/1778136640830-vddpxs-Screenshot_2026_05_02_at_09_23_43_large.jpg	\N	\N	2026-05-07 06:50:41.880834	\N	\N	\N	2026-05-07 06:50:41.878	\N
4	\N	684165026_1538385401621646_4053627532851810922_n.jpg	http://localhost:3052/uploads/sliders/1778157804182-eugiqd-684165026_1538385401621646_4053627532851810922_n_large.jpg	\N	\N	2026-05-07 12:43:24.583816	\N	\N	\N	2026-05-07 12:43:24.581	\N
5	\N	684165026_1538385401621646_4053627532851810922_n.jpg	http://localhost:3052/uploads/sliders/1778157804169-orw7to-684165026_1538385401621646_4053627532851810922_n_large.jpg	\N	\N	2026-05-07 12:43:24.590254	\N	\N	\N	2026-05-07 12:43:24.583	\N
6	\N	684165026_1538385401621646_4053627532851810922_n.jpg	http://localhost:3052/uploads/sliders/1778157915187-hfj8z6-684165026_1538385401621646_4053627532851810922_n_large.jpg	\N	\N	2026-05-07 12:45:15.533369	\N	\N	\N	2026-05-07 12:45:15.53	\N
7	\N	684165026_1538385401621646_4053627532851810922_n.jpg	http://localhost:3052/uploads/sliders/1778157915187-08uox-684165026_1538385401621646_4053627532851810922_n_large.jpg	\N	\N	2026-05-07 12:45:15.534024	\N	\N	\N	2026-05-07 12:45:15.532	\N
8	\N	quality_restoration_20260107225341190.JPEG	http://localhost:3052/uploads/sliders/1778158102941-butaxm-quality_restoration_20260107225341190_large.jpg	\N	\N	2026-05-07 12:48:23.265004	\N	\N	\N	2026-05-07 12:48:23.262	\N
9	\N	quality_restoration_20260107225341190.JPEG	http://localhost:3052/uploads/sliders/1778158102985-cgvox4-quality_restoration_20260107225341190_large.jpg	\N	\N	2026-05-07 12:48:23.316952	\N	\N	\N	2026-05-07 12:48:23.315	\N
\.


--
-- Data for Name: keys; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.keys (id, member_id, public_key, private_key, refresh_token, refresh_tokens_used, created_at, modified_at, token, is_revoke, is_use, expires, updated_at, is_active) FROM stdin;
1	1	\N	\N	\N	\N	2026-05-06 11:43:30.431	2026-05-06 11:43:30.440329	eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJtZW1iZXJJZCI6MSwiZW1haWwiOiIxNjcxMDIwMDAxQGRudS5lZHUudm4iLCJpYXQiOjE3NzgwNjc4MTAsImV4cCI6MTc3ODY3MjYxMH0._8FKcz1e7JG3q-C8CU2yUnueR2obMsmXHSKBnbDKM2A	f	f	2026-05-13 11:43:30.427	2026-05-06 11:43:30.428	t
3	15	\N	\N	\N	\N	2026-05-06 13:01:46.291	2026-05-06 13:01:46.299713	eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJtZW1iZXJJZCI6MTUsImVtYWlsIjoidXNlckB5b3V0aHVuaW9uLmxvY2FsIiwiaWF0IjoxNzc4MTU3OTU2LCJleHAiOjE3OTM3MDk5NTZ9.E45-kwHFbq-Gvd-bOmdbiCVzdrSVuso9oZMEeD0Xy2U	t	f	2026-11-07 12:45:56.798	2026-05-07 12:59:29.14	f
2	14	\N	\N	\N	\N	2026-05-06 13:01:46.218	2026-05-06 13:01:46.226194	eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJtZW1iZXJJZCI6MTQsImVtYWlsIjoiYWRtaW5AeW91dGh1bmlvbi5sb2NhbCIsImlhdCI6MTc3ODQwODQ3NywiZXhwIjoxNzkzOTYwNDc3fQ.a7LSbohVrnx6VopAn5E7wS7XgNiaPswYVj0mNfcikPc	f	f	2026-11-10 10:21:17.725	2026-05-10 10:21:17.725	t
\.


--
-- Data for Name: member_reviews; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.member_reviews (id, member_id, review_type, title, description, point, created_at, created_by) FROM stdin;
1	1	XepLoai	Đánh giá HK1	Đánh giá xuất sắc	90	2026-05-05 18:10:16.615936	\N
2	2	XepLoai	Đánh giá HK1	Đánh giá tốt	85	2026-05-05 18:10:16.615936	\N
3	3	XepLoai	Đánh giá HK1	Đánh giá xuất sắc	88	2026-05-05 18:10:16.615936	\N
4	4	XepLoai	Đánh giá HK1	Đánh giá tốt	80	2026-05-05 18:10:16.615936	\N
5	5	XepLoai	Đánh giá HK1	Đánh giá xuất sắc	92	2026-05-05 18:10:16.615936	\N
6	7	XepLoai	Đánh giá HK1	Đánh giá tốt	82	2026-05-05 18:13:41.168176	\N
7	8	XepLoai	Đánh giá HK1	Đánh giá xuất sắc	91	2026-05-05 18:13:41.168176	\N
8	9	XepLoai	Đánh giá HK1	Đánh giá tốt	78	2026-05-05 18:13:41.168176	\N
9	10	XepLoai	Đánh giá HK1	Đánh giá xuất sắc	95	2026-05-05 18:13:41.168176	\N
10	11	XepLoai	Đánh giá HK1	Đánh giá tốt	83	2026-05-05 18:13:41.168176	\N
11	12	XepLoai	Đánh giá HK1	Đánh giá xuất sắc	89	2026-05-05 18:13:41.168176	\N
12	1	HK1-2025	Danh gia HK1-2025	Xuat sac - tham gia nhieu hoat dong	92	2025-06-30 00:00:00	\N
13	2	HK1-2025	Danh gia HK1-2025	Kha - co gang tham gia	85	2025-06-30 00:00:00	\N
14	3	HK1-2025	Danh gia HK1-2025	Tot - tham gia day du	88	2025-06-30 00:00:00	\N
15	4	HK1-2025	Danh gia HK1-2025	Trung binh kha	75	2025-06-30 00:00:00	\N
16	5	HK1-2025	Danh gia HK1-2025	Xuat sac - bi thu tich cuc	95	2025-06-30 00:00:00	\N
17	6	HK1-2025	Danh gia HK1-2025	Trung binh	70	2025-06-30 00:00:00	\N
18	7	HK1-2025	Danh gia HK1-2025	Kha	82	2025-06-30 00:00:00	\N
19	8	HK1-2025	Danh gia HK1-2025	Tot	87	2025-06-30 00:00:00	\N
20	9	HK1-2025	Danh gia HK1-2025	Trung binh kha	78	2025-06-30 00:00:00	\N
21	10	HK1-2025	Danh gia HK1-2025	Xuat sac	93	2025-06-30 00:00:00	\N
22	11	HK1-2025	Danh gia HK1-2025	Kha	83	2025-06-30 00:00:00	\N
23	12	HK1-2025	Danh gia HK1-2025	Tot	86	2025-06-30 00:00:00	\N
24	1	HK2-2025	Danh gia HK2-2025	Xuat sac	90	2025-12-31 00:00:00	\N
25	2	HK2-2025	Danh gia HK2-2025	Kha	83	2025-12-31 00:00:00	\N
26	3	HK2-2025	Danh gia HK2-2025	Tot	89	2025-12-31 00:00:00	\N
27	4	HK2-2025	Danh gia HK2-2025	Trung binh	72	2025-12-31 00:00:00	\N
28	5	HK2-2025	Danh gia HK2-2025	Xuat sac	96	2025-12-31 00:00:00	\N
29	6	HK2-2025	Danh gia HK2-2025	Trung binh kha	74	2025-12-31 00:00:00	\N
30	7	HK2-2025	Danh gia HK2-2025	Kha	81	2025-12-31 00:00:00	\N
31	8	HK2-2025	Danh gia HK2-2025	Tot	88	2025-12-31 00:00:00	\N
32	9	HK2-2025	Danh gia HK2-2025	Kha	80	2025-12-31 00:00:00	\N
33	10	HK2-2025	Danh gia HK2-2025	Xuat sac	94	2025-12-31 00:00:00	\N
34	11	HK2-2025	Danh gia HK2-2025	Kha	82	2025-12-31 00:00:00	\N
35	12	HK2-2025	Danh gia HK2-2025	Tot	85	2025-12-31 00:00:00	\N
\.


--
-- Data for Name: member_roles; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.member_roles (id, role_id, member_id, assigned_at) FROM stdin;
1	1	1	2026-05-05 18:10:16.390347
2	2	2	2026-05-05 18:10:16.390347
3	3	3	2026-05-05 18:10:16.390347
4	2	4	2026-05-05 18:10:16.390347
5	3	5	2026-05-05 18:10:16.390347
6	2	6	2026-05-05 18:10:16.390347
7	2	7	2026-05-05 18:13:41.198916
8	3	8	2026-05-05 18:13:41.198916
9	2	9	2026-05-05 18:13:41.198916
10	3	10	2026-05-05 18:13:41.198916
11	2	11	2026-05-05 18:13:41.198916
12	3	12	2026-05-05 18:13:41.198916
13	1	14	2026-05-06 13:01:46.13
14	5	15	2026-05-06 13:01:46.139
\.


--
-- Data for Name: member_tokens; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.member_tokens (id, member_id, name, login_provider, value, modified_at) FROM stdin;
1	1	access_token	local	eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJtZW1iZXJJZCI6MSwiZW1haWwiOiIxNjcxMDIwMDAxQGRudS5lZHUudm4iLCJpYXQiOjE3NzgwNjc4MTAsImV4cCI6MTc3ODA2ODcxMH0.kPn8TDCqS3CXjlg_6vqPt0naIf4dFsMy6zQIh48iLro	2026-05-06 11:43:30.465
64	14	access_token	local	eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJtZW1iZXJJZCI6MTQsImVtYWlsIjoiYWRtaW5AeW91dGh1bmlvbi5sb2NhbCIsImlhdCI6MTc3ODQwODQ3NywiZXhwIjoxNzc4NDA5Mzc3fQ.LQdPg8Lmd0cZCrtk11QRvh00prVUT_bmKVA8_5mgMUM	2026-05-10 10:21:17.736
\.


--
-- Data for Name: news; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.news (id, title, article_url, image_url, status, created_at, created_by, modified_at, modified_by) FROM stdin;
11	Ngày hội Việc làm Công nghệ thông tin 2025 – Cầu nối giữa sinh viên và doanh nghiệp	https://dainam.edu.vn/tin-tuc/9	/images/news/news9.jpg	t	2026-04-27 13:23:39.952	\N	2026-04-27 13:23:39.952	\N
12	Workshop “Kỹ năng phỏng vấn và viết CV công nghệ”	https://dainam.edu.vn/tin-tuc/10	/images/news/news10.jpg	t	2026-04-26 13:23:39.958	\N	2026-04-26 13:23:39.958	\N
13	Đêm nhạc Sinh viên Đại Nam – Giai điệu tuổi trẻ	https://dainam.edu.vn/tin-tuc/11	/images/news/news11.jpg	t	2026-04-25 13:23:39.964	\N	2026-04-25 13:23:39.964	\N
14	Sinh viên CNTT tình nguyện hỗ trợ thi tốt nghiệp THPT 2025	https://dainam.edu.vn/tin-tuc/12	/images/news/news12.jpg	t	2026-04-24 13:23:39.97	\N	2026-04-24 13:23:39.97	\N
15	Ra mắt Câu lạc bộ An toàn thông tin DNU-SEC	https://dainam.edu.vn/tin-tuc/13	/images/news/news13.jpg	t	2026-04-23 13:23:39.975	\N	2026-04-23 13:23:39.975	\N
16	Hội thao chào mừng 26/3 – Khỏe để học tập và cống hiến	https://dainam.edu.vn/tin-tuc/14	/images/news/news14.jpg	t	2026-04-22 13:23:39.98	\N	2026-04-22 13:23:39.98	\N
17	Đoàn viên DNU tham gia Dự án “Trồng cây xanh vì môi trường”	https://dainam.edu.vn/tin-tuc/15	/images/news/news15.jpg	t	2026-04-21 13:23:39.986	\N	2026-04-21 13:23:39.986	\N
18	Lễ kỷ niệm 94 năm ngày thành lập Đoàn TNCS Hồ Chí Minh (26/3/1931–2025)	https://dainam.edu.vn/tin-tuc/16	/images/news/news16.jpg	t	2026-04-20 13:23:39.99	\N	2026-04-20 13:23:39.99	\N
3	Khai mạc Chiến dịch Mùa hè xanh 2025 – Sức trẻ Đại Nam ra quân!	https://www.facebook.com/share/r/1FGpjjfHoB/	/images/news/news1.jpg	t	2026-05-05 13:23:39.904	\N	2026-05-07 13:12:06.487	\N
4	Gian hàng gây quỹ thiện nguyện của sinh viên CNTT tại Ngày hội Sinh viên 2025.	https://www.facebook.com/dainam.fit	/images/news/news2.jpg	t	2026-05-04 13:23:39.916	\N	2026-05-07 13:13:14.363	\N
5	Đại hội Liên Chi Đoàn Khoa CNTT nhiệm kỳ 2024 – 2026	https://www.facebook.com/dainam.fit	/images/news/news3.jpg	t	2026-05-03 13:23:39.922	\N	2026-05-07 13:13:23.527	\N
6	Sinh viên CNTT tham gia diễu hành – biểu diễn chào mừng Đại hội Đoàn TNCS Hồ Chí Minh.	https://www.facebook.com/dainam.fit	/images/news/news4.jpg	t	2026-05-02 13:23:39.927	\N	2026-05-07 13:13:30.579	\N
7	CHÚC MỪNG NGÀY NHÀ GIÁO VIỆT NAM 20-11: TRI ÂN CÁC THẦY CÔ GIÁO KHOA CNTT	https://www.facebook.com/dainam.fit	/images/news/news5.jpg	t	2026-05-01 13:23:39.932	\N	2026-05-07 13:13:37.653	\N
8	Tại sao giảng viên Đại học Đại Nam cần đi thực tế doanh nghiệp?	https://www.facebook.com/dainam.fit	/images/news/news6.jpg	t	2026-04-30 13:23:39.936	\N	2026-05-07 13:13:46.345	\N
9	DOANH NGHIỆP ĐỒNG HÀNH TRONG BỒI DƯỠNG KIẾN THỨC THỰC TẾ HỌC PHẦN “CÔNG NGHỆ PHẦN MỀM” CHO SINH VIÊN KHÓA 17 - KHOA CNTT	https://www.facebook.com/dainam.fit	/images/news/news7.jpg	t	2026-04-29 13:23:39.941	\N	2026-05-07 13:13:54.536	\N
10	Giao lưu thể thao “Kết nối đoàn viên – Lan tỏa năng lượng tích cực”	https://www.facebook.com/dainam.fit	/images/news/news8.jpg	t	2026-04-28 13:23:39.945	\N	2026-05-07 13:14:04.251	\N
\.


--
-- Data for Name: permissions; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.permissions (id, name, description, created_at, created_by, modified_at, modified_by) FROM stdin;
\.


--
-- Data for Name: product_images; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.product_images (id, product_id, url, alt_text, sort_order, is_primary) FROM stdin;
\.


--
-- Data for Name: refresh_tokens; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.refresh_tokens (id, user_id, token_hash, expires_at, created_at) FROM stdin;
\.


--
-- Data for Name: role_permissions; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.role_permissions (id, role_id, permission_id, created_at) FROM stdin;
\.


--
-- Data for Name: roles; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.roles (id, name, description, created_at, created_by, modified_at, modified_by) FROM stdin;
1	Admin	Quản trị viên hệ thống	2026-05-05 18:10:16.36628	\N	2026-05-05 18:10:16.36628	\N
2	Bí thư	Bí thư chi đoàn	2026-05-05 18:10:16.36628	\N	2026-05-05 18:10:16.36628	\N
3	Phó Bí thư	Phó bí thư chi đoàn	2026-05-05 18:10:16.36628	\N	2026-05-05 18:10:16.36628	\N
4	Ủy viên	Ủy viên chi đoàn	2026-05-05 18:10:16.36628	\N	2026-05-05 18:10:16.36628	\N
5	Đoàn viên	Đoàn viên bình thường	2026-05-05 18:10:16.36628	\N	2026-05-05 18:10:16.36628	\N
\.


--
-- Data for Name: slider_banners; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.slider_banners (id, title, description, image_url, redirect_url, order_no, status, created_at, created_by, modified_at, modified_by, code, name, image, display_order) FROM stdin;
6	\N	\N	\N	\N	0	1	2026-05-07 12:45:25.143	\N	2026-05-07 12:45:25.143	\N	SLIDER_LANDINGPAGE_01	Banner đoàn 1	http://localhost:3052/uploads/sliders/1778157915187-hfj8z6-684165026_1538385401621646_4053627532851810922_n_large.jpg	0
\.


--
-- Data for Name: variant_attribute_values; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.variant_attribute_values (variant_id, attribute_value_id) FROM stdin;
\.


--
-- Data for Name: youth_union_branches; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.youth_union_branches (id, cohort_id, code, name, created_at, created_by, modified_at, modified_by, description, established_date, status, president_id, secretary_id, vice_secretary_id, secretary, vice_secretary) FROM stdin;
1	1	CD_CNTT1601	Chi đoàn CNTT1601	2026-05-05 18:10:16.215736	\N	2026-05-06 03:43:16.835	1	Chi đoàn lớp CNTT1601	2016-09-05	1	1	2	3	5	9
2	2	CD_CNTT1602	Chi đoàn CNTT1602	2026-05-05 18:10:16.215736	\N	2026-05-06 09:29:59.455	1	Chi đoàn lớp CNTT1602	2016-09-06	1	\N	4	5	3	4
3	3	CD_CNTT1603	Chi đoàn CNTT1603	2026-05-05 18:10:16.215736	\N	2026-05-06 09:30:28.024	1	Chi đoàn lớp CNTT1603	2016-09-07	1	\N	6	\N	6	\N
6	6	CD_CNTT1606	Chi đoàn CNTT1606	2026-05-05 18:10:16.215736	\N	2026-05-07 13:20:52.304	1	Chi đoàn lớp CNTT1606	2016-09-10	1	\N	11	12	11	12
4	4	CD_CNTT1604	Chi đoàn CNTT1604	2026-05-05 18:10:16.215736	\N	2026-05-07 13:21:10.615	1	Chi đoàn lớp CNTT1604	2016-09-08	1	\N	7	8	7	8
8	1	CD_CNTT1701	Chi đoàn CNTT1701	2026-05-07 13:22:20.982	1	2026-05-07 13:22:20.982	1	\N	2023-05-10	1	\N	\N	\N	\N	\N
9	1	CD_CNTT1702	Chi đoàn CNTT1702	2026-05-07 13:23:20.275	1	2026-05-08 14:32:41.25	1	Chi đoàn CNTT1702	2026-05-07	1	\N	\N	\N	\N	\N
5	5	CD_CNTT1605	Chi đoàn CNTT1605	2026-05-05 18:10:16.215736	\N	2026-05-08 14:34:58.177	1	Chi đoàn lớp CNTT1605	2016-09-09	1	\N	9	10	9	10
\.


--
-- Data for Name: youth_union_member_activity_map; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.youth_union_member_activity_map (id, activity_id, member_id, code, checking_attendence, check_in, check_out, approval_status, note, is_archived, created_at, modified_at, created_by, modified_by, branch_id, attendance_status, registered_at) FROM stdin;
1	1	1	\N	0	\N	\N	approved	\N	f	2026-05-05 18:10:16.502923	2026-05-05 18:10:16.502923	\N	\N	1	0	2026-05-05 18:10:16.502923
2	1	2	\N	0	\N	\N	approved	\N	f	2026-05-05 18:10:16.502923	2026-05-05 18:10:16.502923	\N	\N	1	0	2026-05-05 18:10:16.502923
3	2	3	\N	0	\N	\N	approved	\N	f	2026-05-05 18:10:16.502923	2026-05-05 18:10:16.502923	\N	\N	2	0	2026-05-05 18:10:16.502923
4	2	4	\N	0	\N	\N	approved	\N	f	2026-05-05 18:10:16.502923	2026-05-05 18:10:16.502923	\N	\N	2	0	2026-05-05 18:10:16.502923
5	3	5	\N	0	\N	\N	approved	\N	f	2026-05-05 18:10:16.502923	2026-05-05 18:10:16.502923	\N	\N	3	0	2026-05-05 18:10:16.502923
6	4	7	\N	0	\N	\N	approved	\N	f	2026-05-05 18:13:41.136353	2026-05-05 18:13:41.136353	\N	\N	4	0	2026-05-05 18:13:41.136353
7	4	8	\N	0	\N	\N	approved	\N	f	2026-05-05 18:13:41.136353	2026-05-05 18:13:41.136353	\N	\N	4	0	2026-05-05 18:13:41.136353
8	5	9	\N	0	\N	\N	approved	\N	f	2026-05-05 18:13:41.136353	2026-05-05 18:13:41.136353	\N	\N	5	0	2026-05-05 18:13:41.136353
9	5	10	\N	0	\N	\N	approved	\N	f	2026-05-05 18:13:41.136353	2026-05-05 18:13:41.136353	\N	\N	5	0	2026-05-05 18:13:41.136353
10	1	11	\N	0	\N	\N	approved	\N	f	2026-05-05 18:13:41.136353	2026-05-05 18:13:41.136353	\N	\N	6	0	2026-05-05 18:13:41.136353
11	2	12	\N	0	\N	\N	approved	\N	f	2026-05-05 18:13:41.136353	2026-05-05 18:13:41.136353	\N	\N	6	0	2026-05-05 18:13:41.136353
12	21	1	\N	2	\N	\N	pending	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	1	1	2025-01-15 08:00:00
13	21	2	\N	2	\N	\N	rejected	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	1	1	2025-01-15 08:00:00
14	21	3	\N	1	\N	\N	approved	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	2	1	2025-01-15 08:00:00
15	21	4	\N	1	\N	\N	approved	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	2	1	2025-01-15 08:00:00
16	21	5	\N	3	\N	\N	approved	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	2	1	2025-01-15 08:00:00
17	21	6	\N	2	\N	\N	approved	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	2	1	2025-01-15 08:00:00
18	21	7	\N	2	\N	\N	pending	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	4	1	2025-01-15 08:00:00
19	21	8	\N	1	\N	\N	rejected	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	4	1	2025-01-15 08:00:00
20	21	9	\N	0	\N	\N	approved	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	5	0	2025-01-15 08:00:00
21	21	10	\N	2	\N	\N	approved	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	5	1	2025-01-15 08:00:00
22	21	11	\N	2	\N	\N	approved	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	6	1	2025-01-15 08:00:00
23	21	12	\N	1	\N	\N	approved	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	6	1	2025-01-15 08:00:00
24	22	1	\N	1	\N	\N	rejected	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	1	1	2025-02-20 07:30:00
25	22	2	\N	3	\N	\N	approved	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	1	1	2025-02-20 07:30:00
26	22	3	\N	2	\N	\N	approved	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	2	1	2025-02-20 07:30:00
27	22	4	\N	2	\N	\N	approved	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	2	1	2025-02-20 07:30:00
28	22	5	\N	1	\N	\N	approved	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	2	1	2025-02-20 07:30:00
29	22	6	\N	0	\N	\N	pending	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	2	0	2025-02-20 07:30:00
30	22	7	\N	2	\N	\N	rejected	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	4	1	2025-02-20 07:30:00
31	22	8	\N	2	\N	\N	approved	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	4	1	2025-02-20 07:30:00
32	22	9	\N	1	\N	\N	approved	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	5	1	2025-02-20 07:30:00
33	22	10	\N	1	\N	\N	approved	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	5	1	2025-02-20 07:30:00
34	22	11	\N	3	\N	\N	approved	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	6	1	2025-02-20 07:30:00
35	22	12	\N	2	\N	\N	pending	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	6	1	2025-02-20 07:30:00
36	23	1	\N	2	\N	\N	approved	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	1	1	2025-03-05 08:00:00
37	23	2	\N	1	\N	\N	approved	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	1	1	2025-03-05 08:00:00
38	23	3	\N	0	\N	\N	approved	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	2	0	2025-03-05 08:00:00
39	23	4	\N	2	\N	\N	approved	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	2	1	2025-03-05 08:00:00
40	23	5	\N	2	\N	\N	pending	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	2	1	2025-03-05 08:00:00
41	23	6	\N	1	\N	\N	rejected	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	2	1	2025-03-05 08:00:00
42	23	7	\N	1	\N	\N	approved	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	4	1	2025-03-05 08:00:00
43	23	8	\N	3	\N	\N	approved	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	4	1	2025-03-05 08:00:00
44	23	9	\N	2	\N	\N	approved	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	5	1	2025-03-05 08:00:00
45	23	10	\N	2	\N	\N	approved	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	5	1	2025-03-05 08:00:00
46	23	11	\N	1	\N	\N	pending	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	6	1	2025-03-05 08:00:00
47	23	12	\N	0	\N	\N	rejected	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	6	0	2025-03-05 08:00:00
48	24	1	\N	2	\N	\N	approved	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	1	1	2025-04-10 07:00:00
49	24	2	\N	2	\N	\N	approved	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	1	1	2025-04-10 07:00:00
50	24	3	\N	1	\N	\N	approved	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	2	1	2025-04-10 07:00:00
51	24	4	\N	1	\N	\N	pending	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	2	1	2025-04-10 07:00:00
52	24	5	\N	3	\N	\N	rejected	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	2	1	2025-04-10 07:00:00
53	24	6	\N	2	\N	\N	approved	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	2	1	2025-04-10 07:00:00
54	24	7	\N	2	\N	\N	approved	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	4	1	2025-04-10 07:00:00
55	24	8	\N	1	\N	\N	approved	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	4	1	2025-04-10 07:00:00
56	24	9	\N	0	\N	\N	approved	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	5	0	2025-04-10 07:00:00
57	24	10	\N	2	\N	\N	pending	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	5	1	2025-04-10 07:00:00
58	24	11	\N	2	\N	\N	rejected	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	6	1	2025-04-10 07:00:00
59	24	12	\N	1	\N	\N	approved	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	6	1	2025-04-10 07:00:00
60	25	1	\N	1	\N	\N	approved	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	1	1	2025-01-25 13:00:00
61	25	2	\N	3	\N	\N	approved	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	1	1	2025-01-25 13:00:00
62	25	3	\N	2	\N	\N	pending	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	2	1	2025-01-25 13:00:00
63	25	4	\N	2	\N	\N	rejected	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	2	1	2025-01-25 13:00:00
64	25	5	\N	1	\N	\N	approved	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	2	1	2025-01-25 13:00:00
65	25	6	\N	0	\N	\N	approved	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	2	0	2025-01-25 13:00:00
66	25	7	\N	2	\N	\N	approved	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	4	1	2025-01-25 13:00:00
67	25	8	\N	2	\N	\N	approved	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	4	1	2025-01-25 13:00:00
68	25	9	\N	1	\N	\N	pending	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	5	1	2025-01-25 13:00:00
69	25	10	\N	1	\N	\N	rejected	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	5	1	2025-01-25 13:00:00
70	25	11	\N	3	\N	\N	approved	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	6	1	2025-01-25 13:00:00
71	25	12	\N	2	\N	\N	approved	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	6	1	2025-01-25 13:00:00
72	26	1	\N	2	\N	\N	approved	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	1	1	2025-03-18 08:00:00
73	26	2	\N	1	\N	\N	pending	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	1	1	2025-03-18 08:00:00
74	26	3	\N	0	\N	\N	rejected	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	2	0	2025-03-18 08:00:00
75	26	4	\N	2	\N	\N	approved	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	2	1	2025-03-18 08:00:00
76	26	5	\N	2	\N	\N	approved	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	2	1	2025-03-18 08:00:00
77	26	6	\N	1	\N	\N	approved	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	2	1	2025-03-18 08:00:00
78	26	7	\N	1	\N	\N	approved	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	4	1	2025-03-18 08:00:00
79	26	8	\N	3	\N	\N	pending	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	4	1	2025-03-18 08:00:00
80	26	9	\N	2	\N	\N	rejected	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	5	1	2025-03-18 08:00:00
81	26	10	\N	2	\N	\N	approved	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	5	1	2025-03-18 08:00:00
82	26	11	\N	1	\N	\N	approved	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	6	1	2025-03-18 08:00:00
83	26	12	\N	0	\N	\N	approved	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	6	0	2025-03-18 08:00:00
84	27	1	\N	2	\N	\N	pending	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	1	1	2025-05-10 08:00:00
85	27	2	\N	2	\N	\N	rejected	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	1	1	2025-05-10 08:00:00
86	27	3	\N	1	\N	\N	approved	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	2	1	2025-05-10 08:00:00
87	27	4	\N	1	\N	\N	approved	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	2	1	2025-05-10 08:00:00
88	27	5	\N	3	\N	\N	approved	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	2	1	2025-05-10 08:00:00
89	27	6	\N	2	\N	\N	approved	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	2	1	2025-05-10 08:00:00
90	27	7	\N	2	\N	\N	pending	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	4	1	2025-05-10 08:00:00
91	27	8	\N	1	\N	\N	rejected	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	4	1	2025-05-10 08:00:00
92	27	9	\N	0	\N	\N	approved	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	5	0	2025-05-10 08:00:00
93	27	10	\N	2	\N	\N	approved	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	5	1	2025-05-10 08:00:00
94	27	11	\N	2	\N	\N	approved	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	6	1	2025-05-10 08:00:00
95	27	12	\N	1	\N	\N	approved	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	6	1	2025-05-10 08:00:00
96	28	1	\N	1	\N	\N	rejected	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	1	1	2025-02-10 08:00:00
97	28	2	\N	3	\N	\N	approved	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	1	1	2025-02-10 08:00:00
98	28	3	\N	2	\N	\N	approved	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	2	1	2025-02-10 08:00:00
99	28	4	\N	2	\N	\N	approved	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	2	1	2025-02-10 08:00:00
100	28	5	\N	1	\N	\N	approved	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	2	1	2025-02-10 08:00:00
101	28	6	\N	0	\N	\N	pending	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	2	0	2025-02-10 08:00:00
102	28	7	\N	2	\N	\N	rejected	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	4	1	2025-02-10 08:00:00
103	28	8	\N	2	\N	\N	approved	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	4	1	2025-02-10 08:00:00
104	28	9	\N	1	\N	\N	approved	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	5	1	2025-02-10 08:00:00
105	28	10	\N	1	\N	\N	approved	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	5	1	2025-02-10 08:00:00
106	28	11	\N	3	\N	\N	approved	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	6	1	2025-02-10 08:00:00
107	28	12	\N	2	\N	\N	pending	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	6	1	2025-02-10 08:00:00
108	29	1	\N	2	\N	\N	approved	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	1	1	2025-03-26 06:00:00
109	29	2	\N	1	\N	\N	approved	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	1	1	2025-03-26 06:00:00
110	29	3	\N	0	\N	\N	approved	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	2	0	2025-03-26 06:00:00
111	29	4	\N	2	\N	\N	approved	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	2	1	2025-03-26 06:00:00
112	29	5	\N	2	\N	\N	pending	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	2	1	2025-03-26 06:00:00
113	29	6	\N	1	\N	\N	rejected	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	2	1	2025-03-26 06:00:00
114	29	7	\N	1	\N	\N	approved	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	4	1	2025-03-26 06:00:00
115	29	8	\N	3	\N	\N	approved	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	4	1	2025-03-26 06:00:00
116	29	9	\N	2	\N	\N	approved	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	5	1	2025-03-26 06:00:00
117	29	10	\N	2	\N	\N	approved	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	5	1	2025-03-26 06:00:00
118	29	11	\N	1	\N	\N	pending	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	6	1	2025-03-26 06:00:00
119	29	12	\N	0	\N	\N	rejected	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	6	0	2025-03-26 06:00:00
120	30	1	\N	2	\N	\N	approved	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	1	1	2025-04-20 18:00:00
121	30	2	\N	2	\N	\N	approved	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	1	1	2025-04-20 18:00:00
122	30	3	\N	1	\N	\N	approved	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	2	1	2025-04-20 18:00:00
123	30	4	\N	1	\N	\N	pending	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	2	1	2025-04-20 18:00:00
124	30	5	\N	3	\N	\N	rejected	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	2	1	2025-04-20 18:00:00
125	30	6	\N	2	\N	\N	approved	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	2	1	2025-04-20 18:00:00
126	30	7	\N	2	\N	\N	approved	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	4	1	2025-04-20 18:00:00
127	30	8	\N	1	\N	\N	approved	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	4	1	2025-04-20 18:00:00
128	30	9	\N	0	\N	\N	approved	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	5	0	2025-04-20 18:00:00
129	30	10	\N	2	\N	\N	pending	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	5	1	2025-04-20 18:00:00
130	30	11	\N	2	\N	\N	rejected	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	6	1	2025-04-20 18:00:00
131	30	12	\N	1	\N	\N	approved	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	6	1	2025-04-20 18:00:00
132	31	1	\N	1	\N	\N	approved	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	1	1	2025-06-15 08:00:00
133	31	2	\N	3	\N	\N	approved	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	1	1	2025-06-15 08:00:00
134	31	3	\N	2	\N	\N	pending	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	2	1	2025-06-15 08:00:00
135	31	4	\N	2	\N	\N	rejected	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	2	1	2025-06-15 08:00:00
136	31	5	\N	1	\N	\N	approved	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	2	1	2025-06-15 08:00:00
137	31	6	\N	0	\N	\N	approved	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	2	0	2025-06-15 08:00:00
138	31	7	\N	2	\N	\N	approved	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	4	1	2025-06-15 08:00:00
139	31	8	\N	2	\N	\N	approved	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	4	1	2025-06-15 08:00:00
140	31	9	\N	1	\N	\N	pending	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	5	1	2025-06-15 08:00:00
141	31	10	\N	1	\N	\N	rejected	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	5	1	2025-06-15 08:00:00
142	31	11	\N	3	\N	\N	approved	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	6	1	2025-06-15 08:00:00
143	31	12	\N	2	\N	\N	approved	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	6	1	2025-06-15 08:00:00
144	32	1	\N	2	\N	\N	approved	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	1	1	2025-05-25 08:00:00
145	32	2	\N	1	\N	\N	pending	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	1	1	2025-05-25 08:00:00
146	32	3	\N	0	\N	\N	rejected	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	2	0	2025-05-25 08:00:00
147	32	4	\N	2	\N	\N	approved	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	2	1	2025-05-25 08:00:00
148	32	5	\N	2	\N	\N	approved	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	2	1	2025-05-25 08:00:00
149	32	6	\N	1	\N	\N	approved	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	2	1	2025-05-25 08:00:00
150	32	7	\N	1	\N	\N	approved	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	4	1	2025-05-25 08:00:00
151	32	8	\N	3	\N	\N	pending	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	4	1	2025-05-25 08:00:00
152	32	9	\N	2	\N	\N	rejected	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	5	1	2025-05-25 08:00:00
153	32	10	\N	2	\N	\N	approved	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	5	1	2025-05-25 08:00:00
154	32	11	\N	1	\N	\N	approved	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	6	1	2025-05-25 08:00:00
155	32	12	\N	0	\N	\N	approved	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	6	0	2025-05-25 08:00:00
156	33	1	\N	2	\N	\N	pending	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	1	1	2025-07-05 07:00:00
157	33	2	\N	2	\N	\N	rejected	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	1	1	2025-07-05 07:00:00
158	33	3	\N	1	\N	\N	approved	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	2	1	2025-07-05 07:00:00
159	33	4	\N	1	\N	\N	approved	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	2	1	2025-07-05 07:00:00
160	33	5	\N	3	\N	\N	approved	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	2	1	2025-07-05 07:00:00
161	33	6	\N	2	\N	\N	approved	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	2	1	2025-07-05 07:00:00
162	33	7	\N	2	\N	\N	pending	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	4	1	2025-07-05 07:00:00
163	33	8	\N	1	\N	\N	rejected	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	4	1	2025-07-05 07:00:00
164	33	9	\N	0	\N	\N	approved	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	5	0	2025-07-05 07:00:00
165	33	10	\N	2	\N	\N	approved	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	5	1	2025-07-05 07:00:00
166	33	11	\N	2	\N	\N	approved	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	6	1	2025-07-05 07:00:00
167	33	12	\N	1	\N	\N	approved	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	6	1	2025-07-05 07:00:00
168	34	1	\N	1	\N	\N	rejected	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	1	1	2025-08-15 07:30:00
169	34	2	\N	3	\N	\N	approved	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	1	1	2025-08-15 07:30:00
170	34	3	\N	2	\N	\N	approved	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	2	1	2025-08-15 07:30:00
171	34	4	\N	2	\N	\N	approved	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	2	1	2025-08-15 07:30:00
172	34	5	\N	1	\N	\N	approved	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	2	1	2025-08-15 07:30:00
173	34	6	\N	0	\N	\N	pending	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	2	0	2025-08-15 07:30:00
174	34	7	\N	2	\N	\N	rejected	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	4	1	2025-08-15 07:30:00
175	34	8	\N	2	\N	\N	approved	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	4	1	2025-08-15 07:30:00
176	34	9	\N	1	\N	\N	approved	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	5	1	2025-08-15 07:30:00
177	34	10	\N	1	\N	\N	approved	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	5	1	2025-08-15 07:30:00
178	34	11	\N	3	\N	\N	approved	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	6	1	2025-08-15 07:30:00
179	34	12	\N	2	\N	\N	pending	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	6	1	2025-08-15 07:30:00
180	35	1	\N	2	\N	\N	approved	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	1	1	2025-09-10 14:00:00
181	35	2	\N	1	\N	\N	approved	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	1	1	2025-09-10 14:00:00
182	35	3	\N	0	\N	\N	approved	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	2	0	2025-09-10 14:00:00
183	35	4	\N	2	\N	\N	approved	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	2	1	2025-09-10 14:00:00
184	35	5	\N	2	\N	\N	pending	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	2	1	2025-09-10 14:00:00
185	35	6	\N	1	\N	\N	rejected	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	2	1	2025-09-10 14:00:00
186	35	7	\N	1	\N	\N	approved	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	4	1	2025-09-10 14:00:00
187	35	8	\N	3	\N	\N	approved	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	4	1	2025-09-10 14:00:00
188	35	9	\N	2	\N	\N	approved	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	5	1	2025-09-10 14:00:00
189	35	10	\N	2	\N	\N	approved	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	5	1	2025-09-10 14:00:00
190	35	11	\N	1	\N	\N	pending	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	6	1	2025-09-10 14:00:00
191	35	12	\N	0	\N	\N	rejected	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	6	0	2025-09-10 14:00:00
192	36	1	\N	2	\N	\N	approved	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	1	1	2025-07-20 08:00:00
193	36	2	\N	2	\N	\N	approved	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	1	1	2025-07-20 08:00:00
194	36	3	\N	1	\N	\N	approved	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	2	1	2025-07-20 08:00:00
195	36	4	\N	1	\N	\N	pending	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	2	1	2025-07-20 08:00:00
196	36	5	\N	3	\N	\N	rejected	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	2	1	2025-07-20 08:00:00
197	36	6	\N	2	\N	\N	approved	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	2	1	2025-07-20 08:00:00
198	36	7	\N	2	\N	\N	approved	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	4	1	2025-07-20 08:00:00
199	36	8	\N	1	\N	\N	approved	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	4	1	2025-07-20 08:00:00
200	36	9	\N	0	\N	\N	approved	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	5	0	2025-07-20 08:00:00
201	36	10	\N	2	\N	\N	pending	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	5	1	2025-07-20 08:00:00
202	36	11	\N	2	\N	\N	rejected	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	6	1	2025-07-20 08:00:00
203	36	12	\N	1	\N	\N	approved	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	6	1	2025-07-20 08:00:00
204	37	1	\N	1	\N	\N	approved	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	1	1	2025-08-28 08:00:00
205	37	2	\N	3	\N	\N	approved	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	1	1	2025-08-28 08:00:00
206	37	3	\N	2	\N	\N	pending	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	2	1	2025-08-28 08:00:00
207	37	4	\N	2	\N	\N	rejected	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	2	1	2025-08-28 08:00:00
208	37	5	\N	1	\N	\N	approved	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	2	1	2025-08-28 08:00:00
209	37	6	\N	0	\N	\N	approved	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	2	0	2025-08-28 08:00:00
210	37	7	\N	2	\N	\N	approved	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	4	1	2025-08-28 08:00:00
211	37	8	\N	2	\N	\N	approved	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	4	1	2025-08-28 08:00:00
212	37	9	\N	1	\N	\N	pending	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	5	1	2025-08-28 08:00:00
213	37	10	\N	1	\N	\N	rejected	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	5	1	2025-08-28 08:00:00
214	37	11	\N	3	\N	\N	approved	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	6	1	2025-08-28 08:00:00
215	37	12	\N	2	\N	\N	approved	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	6	1	2025-08-28 08:00:00
216	38	1	\N	2	\N	\N	approved	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	1	1	2025-10-15 13:00:00
217	38	2	\N	1	\N	\N	pending	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	1	1	2025-10-15 13:00:00
218	38	3	\N	0	\N	\N	rejected	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	2	0	2025-10-15 13:00:00
219	38	4	\N	2	\N	\N	approved	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	2	1	2025-10-15 13:00:00
220	38	5	\N	2	\N	\N	approved	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	2	1	2025-10-15 13:00:00
221	38	6	\N	1	\N	\N	approved	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	2	1	2025-10-15 13:00:00
222	38	7	\N	1	\N	\N	approved	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	4	1	2025-10-15 13:00:00
223	38	8	\N	3	\N	\N	pending	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	4	1	2025-10-15 13:00:00
224	38	9	\N	2	\N	\N	rejected	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	5	1	2025-10-15 13:00:00
225	38	10	\N	2	\N	\N	approved	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	5	1	2025-10-15 13:00:00
226	38	11	\N	1	\N	\N	approved	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	6	1	2025-10-15 13:00:00
227	38	12	\N	0	\N	\N	approved	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	6	0	2025-10-15 13:00:00
228	39	1	\N	2	\N	\N	pending	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	1	1	2025-09-05 06:30:00
229	39	2	\N	2	\N	\N	rejected	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	1	1	2025-09-05 06:30:00
230	39	3	\N	1	\N	\N	approved	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	2	1	2025-09-05 06:30:00
231	39	4	\N	1	\N	\N	approved	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	2	1	2025-09-05 06:30:00
232	39	5	\N	3	\N	\N	approved	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	2	1	2025-09-05 06:30:00
233	39	6	\N	2	\N	\N	approved	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	2	1	2025-09-05 06:30:00
234	39	7	\N	2	\N	\N	pending	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	4	1	2025-09-05 06:30:00
235	39	8	\N	1	\N	\N	rejected	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	4	1	2025-09-05 06:30:00
236	39	9	\N	0	\N	\N	approved	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	5	0	2025-09-05 06:30:00
237	39	10	\N	2	\N	\N	approved	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	5	1	2025-09-05 06:30:00
238	39	11	\N	2	\N	\N	approved	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	6	1	2025-09-05 06:30:00
239	39	12	\N	1	\N	\N	approved	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	6	1	2025-09-05 06:30:00
240	40	1	\N	1	\N	\N	rejected	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	1	1	2025-10-28 05:30:00
241	40	2	\N	3	\N	\N	approved	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	1	1	2025-10-28 05:30:00
242	40	3	\N	2	\N	\N	approved	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	2	1	2025-10-28 05:30:00
243	40	4	\N	2	\N	\N	approved	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	2	1	2025-10-28 05:30:00
244	40	5	\N	1	\N	\N	approved	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	2	1	2025-10-28 05:30:00
245	40	6	\N	0	\N	\N	pending	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	2	0	2025-10-28 05:30:00
246	40	7	\N	2	\N	\N	rejected	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	4	1	2025-10-28 05:30:00
247	40	8	\N	2	\N	\N	approved	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	4	1	2025-10-28 05:30:00
248	40	9	\N	1	\N	\N	approved	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	5	1	2025-10-28 05:30:00
249	40	10	\N	1	\N	\N	approved	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	5	1	2025-10-28 05:30:00
250	40	11	\N	3	\N	\N	approved	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	6	1	2025-10-28 05:30:00
251	40	12	\N	2	\N	\N	pending	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	6	1	2025-10-28 05:30:00
252	41	1	\N	2	\N	\N	approved	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	1	1	2025-12-10 18:00:00
253	41	2	\N	1	\N	\N	approved	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	1	1	2025-12-10 18:00:00
254	41	3	\N	0	\N	\N	approved	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	2	0	2025-12-10 18:00:00
255	41	4	\N	2	\N	\N	approved	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	2	1	2025-12-10 18:00:00
256	41	5	\N	2	\N	\N	pending	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	2	1	2025-12-10 18:00:00
257	41	6	\N	1	\N	\N	rejected	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	2	1	2025-12-10 18:00:00
258	41	7	\N	1	\N	\N	approved	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	4	1	2025-12-10 18:00:00
259	41	8	\N	3	\N	\N	approved	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	4	1	2025-12-10 18:00:00
260	41	9	\N	2	\N	\N	approved	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	5	1	2025-12-10 18:00:00
261	41	10	\N	2	\N	\N	approved	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	5	1	2025-12-10 18:00:00
262	41	11	\N	1	\N	\N	pending	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	6	1	2025-12-10 18:00:00
263	41	12	\N	0	\N	\N	rejected	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	6	0	2025-12-10 18:00:00
264	42	1	\N	2	\N	\N	approved	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	1	1	2025-11-20 08:00:00
265	42	2	\N	2	\N	\N	approved	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	1	1	2025-11-20 08:00:00
266	42	3	\N	1	\N	\N	approved	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	2	1	2025-11-20 08:00:00
267	42	4	\N	1	\N	\N	pending	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	2	1	2025-11-20 08:00:00
268	42	5	\N	3	\N	\N	rejected	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	2	1	2025-11-20 08:00:00
269	42	6	\N	2	\N	\N	approved	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	2	1	2025-11-20 08:00:00
270	42	7	\N	2	\N	\N	approved	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	4	1	2025-11-20 08:00:00
271	42	8	\N	1	\N	\N	approved	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	4	1	2025-11-20 08:00:00
272	42	9	\N	0	\N	\N	approved	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	5	0	2025-11-20 08:00:00
273	42	10	\N	2	\N	\N	pending	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	5	1	2025-11-20 08:00:00
274	42	11	\N	2	\N	\N	rejected	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	6	1	2025-11-20 08:00:00
275	42	12	\N	1	\N	\N	approved	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	6	1	2025-11-20 08:00:00
276	43	1	\N	1	\N	\N	approved	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	1	1	2025-11-05 00:00:00
277	43	2	\N	3	\N	\N	approved	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	1	1	2025-11-05 00:00:00
278	43	3	\N	2	\N	\N	pending	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	2	1	2025-11-05 00:00:00
279	43	4	\N	2	\N	\N	rejected	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	2	1	2025-11-05 00:00:00
280	43	5	\N	1	\N	\N	approved	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	2	1	2025-11-05 00:00:00
281	43	6	\N	0	\N	\N	approved	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	2	0	2025-11-05 00:00:00
282	43	7	\N	2	\N	\N	approved	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	4	1	2025-11-05 00:00:00
283	43	8	\N	2	\N	\N	approved	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	4	1	2025-11-05 00:00:00
284	43	9	\N	1	\N	\N	pending	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	5	1	2025-11-05 00:00:00
285	43	10	\N	1	\N	\N	rejected	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	5	1	2025-11-05 00:00:00
286	43	11	\N	3	\N	\N	approved	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	6	1	2025-11-05 00:00:00
287	43	12	\N	2	\N	\N	approved	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	6	1	2025-11-05 00:00:00
288	44	1	\N	2	\N	\N	approved	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	1	1	2025-12-01 08:00:00
289	44	2	\N	1	\N	\N	pending	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	1	1	2025-12-01 08:00:00
290	44	3	\N	0	\N	\N	rejected	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	2	0	2025-12-01 08:00:00
291	44	4	\N	2	\N	\N	approved	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	2	1	2025-12-01 08:00:00
292	44	5	\N	2	\N	\N	approved	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	2	1	2025-12-01 08:00:00
293	44	6	\N	1	\N	\N	approved	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	2	1	2025-12-01 08:00:00
294	44	7	\N	1	\N	\N	approved	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	4	1	2025-12-01 08:00:00
295	44	8	\N	3	\N	\N	pending	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	4	1	2025-12-01 08:00:00
296	44	9	\N	2	\N	\N	rejected	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	5	1	2025-12-01 08:00:00
297	44	10	\N	2	\N	\N	approved	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	5	1	2025-12-01 08:00:00
298	44	11	\N	1	\N	\N	approved	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	6	1	2025-12-01 08:00:00
299	44	12	\N	0	\N	\N	approved	\N	f	2026-05-10 17:07:26.476166	2026-05-10 17:07:26.476166	\N	\N	6	0	2025-12-01 08:00:00
\.


--
-- Data for Name: youth_union_member_activity_maps; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.youth_union_member_activity_maps (id, member_id, activity_id, code, check_in, check_out, checking_attendence, created_at, created_by, modified_at, modified_by) FROM stdin;
6	15	18	REG-18-15-1778153749279	2026-05-07 11:36:21.649	\N	1	2026-05-07 11:35:49.286649	\N	2026-05-07 11:35:49.286649	\N
5	9	18	REG-18-9-1778153297330	2026-05-07 11:52:18.282	2026-05-07 11:52:24.011	2	2026-05-07 11:28:17.332003	\N	2026-05-07 11:28:17.332003	\N
7	20	19	REG-19-20-1778154955753	\N	\N	0	2026-05-07 11:55:55.75419	\N	2026-05-07 11:55:55.75419	\N
8	21	20	REG-20-21-1778155234701	2026-05-08 14:47:16.887	\N	1	2026-05-07 12:00:34.701605	\N	2026-05-08 14:46:09.123	\N
\.


--
-- Data for Name: youth_union_member_branch_history; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.youth_union_member_branch_history (id, branch_id, member_id, "position", start_date, end_date, status, note, created_at, created_by, modified_at, modified_by) FROM stdin;
2	1	2	Bí thư	2016-09-01	\N	1	\N	2026-05-05 18:10:16.337926	\N	2026-05-05 18:10:16.337926	\N
10	5	10	Phó Bí thư	2016-09-01	\N	1	\N	2026-05-05 18:13:41.104738	\N	2026-05-05 18:13:41.104738	\N
8	4	8	Phó Bí thư	2016-09-01	2026-05-06	1	\N	2026-05-05 18:13:41.104738	\N	2026-05-06 00:57:27.179	\N
9	5	9	Bí thư	2016-09-01	2026-05-06	1	\N	2026-05-05 18:13:41.104738	\N	2026-05-06 01:42:54.679	\N
3	1	3	Phó Bí thư	2016-09-01	2026-05-06	1	\N	2026-05-05 18:10:16.337926	\N	2026-05-06 02:32:34.455	\N
6	3	6	Bí thư	2016-09-01	2026-05-06	1	\N	2026-05-05 18:10:16.337926	\N	2026-05-06 02:33:54.809	\N
17	3	6	Đoàn viên	2026-05-06	2026-05-06	\N	\N	2026-05-06 02:33:54.811	\N	2026-05-06 02:34:03.083	\N
15	1	3	Đoàn viên	2026-05-06	2026-05-06	\N	\N	2026-05-06 02:32:34.458	\N	2026-05-06 02:34:12.68	\N
4	2	4	Bí thư	2016-09-01	2026-05-06	1	\N	2026-05-05 18:10:16.337926	\N	2026-05-06 02:34:18.233	\N
5	2	5	Phó Bí thư	2016-09-01	2026-05-06	1	\N	2026-05-05 18:10:16.337926	\N	2026-05-06 02:42:34.058	\N
22	2	5	Bí thư	2026-05-06	2026-05-06	\N	\N	2026-05-06 02:42:34.059	\N	2026-05-06 03:41:29.021	\N
19	2	3	Phó Bí thư	2026-05-06	\N	\N	\N	2026-05-06 02:34:12.682	\N	2026-05-06 09:29:59.569	\N
20	2	4	Bí thư	2026-05-06	\N	\N	\N	2026-05-06 02:34:18.236	\N	2026-05-06 09:29:59.587	\N
24	3	8	Bí thư	2026-05-06	\N	\N	\N	2026-05-06 09:30:16.456	\N	2026-05-06 09:30:28.141	\N
21	4	8	uỷ viên	2026-05-06	2026-05-06	\N	\N	2026-05-06 02:35:43.449	\N	2026-05-06 09:30:16.452	\N
26	1	14	uỷ viên	2026-05-07	2026-05-07	\N	\N	2026-05-07 10:30:27.086	\N	2026-05-07 10:30:38.057	\N
25	1	15	uỷ viên	2026-05-07	2026-05-07	\N	\N	2026-05-07 10:30:18.538	\N	2026-05-07 10:30:33.962	\N
13	4	8	uỷ viên	2026-05-06	2026-05-06	\N	\N	2026-05-06 00:57:27.183	\N	2026-05-06 02:35:43.446	\N
14	5	9	uỷ viên	2026-05-06	2026-05-06	\N	\N	2026-05-06 01:42:54.687	\N	2026-05-06 02:33:00.776	\N
32	6	20	Bí thư	2026-05-07	\N	\N	\N	2026-05-07 13:19:04.842	\N	2026-05-07 13:20:52.822	\N
31	4	21	Bí thư	2026-05-07	\N	\N	\N	2026-05-07 13:18:56.733	\N	2026-05-07 13:21:11.17	\N
18	2	6	Đoàn viên	2026-05-06	\N	\N	\N	2026-05-06 02:34:03.088	\N	2026-05-07 13:32:42.174	\N
23	2	5	Ủy viên	2026-05-06	\N	\N	\N	2026-05-06 03:41:29.03	\N	2026-05-07 13:32:42.178	\N
16	5	9	Ủy viên	2026-05-06	\N	\N	\N	2026-05-06 02:33:00.779	\N	2026-05-07 13:32:49.831	\N
30	4	22	Ủy viên	2026-05-07	\N	\N	\N	2026-05-07 13:17:27.072	\N	2026-05-07 13:32:57.18	\N
7	4	7	Phó Bí thư	2016-09-01	\N	1	\N	2026-05-05 18:13:41.104738	\N	2026-05-07 13:32:59.888	\N
11	6	11	Phó Bí thư	2016-09-01	\N	1	\N	2026-05-05 18:13:41.104738	\N	2026-05-07 13:33:05.541	\N
12	6	12	Ủy viên	2016-09-01	\N	1	\N	2026-05-05 18:13:41.104738	\N	2026-05-07 13:33:06.977	\N
27	1	15	Ủy viên	2026-05-07	\N	\N	\N	2026-05-07 10:30:33.965	\N	2026-05-07 13:33:22.348	\N
29	1	38	Phó Bí thư	2026-05-07	\N	\N	\N	2026-05-07 13:09:25.367	\N	2026-05-07 13:33:26.555	\N
28	1	14	Đoàn viên	2026-05-07	2026-05-08	\N	\N	2026-05-07 10:30:38.06	\N	2026-05-08 14:32:12.476	\N
33	9	14	Bí thư	2026-05-08	\N	\N	\N	2026-05-08 14:32:12.484	\N	2026-05-08 14:32:41.343	\N
1	1	1	Đoàn viên	2016-09-01	2026-05-08	1	\N	2026-05-05 18:10:16.337926	\N	2026-05-08 14:34:28.026	\N
34	5	1	Bí thư	2026-05-08	\N	\N	\N	2026-05-08 14:34:28.029	\N	2026-05-08 14:34:58.227	\N
\.


--
-- Data for Name: youth_union_members; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.youth_union_members (id, code, full_name, gender, date_of_birth, join_date, "position", status, note, created_at, created_by, modified_at, modified_by, user_name, email, password_hash, phone_number, is_email_confirmed, avatar_url, address, student_code, facebook_url, zalo) FROM stdin;
2	DV002	Trần Thị Hai	f	2000-02-02	2016-09-01	\N	1	\N	2026-05-05 18:10:16.190095	\N	2026-05-05 18:10:16.190095	\N	1671020002	1671020002@dnu.edu.vn	$2a$12$UT.o7yhuxc/TMbQ/s58jjuP5WpyrdKx6b0Qasumc/YktqLpyX/Vda	0987654322	t	\N	\N	1671020002	\N	\N
7	DV007	Bùi Thị Bảy	f	2000-07-07	2016-09-01	\N	1	\N	2026-05-05 18:13:40.868533	\N	2026-05-05 18:13:40.868533	\N	1671020007	1671020007@dnu.edu.vn	$2a$12$UT.o7yhuxc/TMbQ/s58jjuP5WpyrdKx6b0Qasumc/YktqLpyX/Vda	0987654327	t	\N	\N	1671020007	\N	\N
10	DV010	Phan Văn Mười	t	2000-10-10	2016-09-01	\N	1	\N	2026-05-05 18:13:40.868533	\N	2026-05-05 18:13:40.868533	\N	1671020010	1671020010@dnu.edu.vn	$2a$12$UT.o7yhuxc/TMbQ/s58jjuP5WpyrdKx6b0Qasumc/YktqLpyX/Vda	0987654330	t	\N	\N	1671020010	\N	\N
11	DV011	Lý Thị Mười Một	f	2000-11-11	2016-09-01	\N	1	\N	2026-05-05 18:13:40.868533	\N	2026-05-05 18:13:40.868533	\N	1671020011	1671020011@dnu.edu.vn	$2a$12$UT.o7yhuxc/TMbQ/s58jjuP5WpyrdKx6b0Qasumc/YktqLpyX/Vda	0987654331	t	\N	\N	1671020011	\N	\N
12	DV012	Trịnh Văn Mười Hai	t	2000-12-12	2016-09-01	\N	1	\N	2026-05-05 18:13:40.868533	\N	2026-05-05 18:13:40.868533	\N	1671020012	1671020012@dnu.edu.vn	$2a$12$UT.o7yhuxc/TMbQ/s58jjuP5WpyrdKx6b0Qasumc/YktqLpyX/Vda	0987654332	t	\N	\N	1671020012	\N	\N
9	DV009	Đỗ Thị Chín	f	2000-09-09	2016-09-01	Đoàn viên	1	\N	2026-05-05 18:13:40.868533	\N	2026-05-06 02:33:00.761	1	1671020009	1671020009@dnu.edu.vn	$2a$12$UT.o7yhuxc/TMbQ/s58jjuP5WpyrdKx6b0Qasumc/YktqLpyX/Vda	0987654329	t	\N	\N	1671020009	\N	\N
6	DV006	Đặng Văn Sáu	t	2000-06-06	2016-09-01	Đoàn viên	1	\N	2026-05-05 18:10:16.190095	\N	2026-05-06 02:34:03.068	1	1671020006	1671020006@dnu.edu.vn	$2a$12$UT.o7yhuxc/TMbQ/s58jjuP5WpyrdKx6b0Qasumc/YktqLpyX/Vda	0987654326	t	\N	\N	1671020006	\N	\N
3	DV003	Lê Văn Ba	t	2000-03-03	2016-09-01	Đoàn viên	1	\N	2026-05-05 18:10:16.190095	\N	2026-05-06 02:34:12.667	1	1671020003	1671020003@dnu.edu.vn	$2a$12$UT.o7yhuxc/TMbQ/s58jjuP5WpyrdKx6b0Qasumc/YktqLpyX/Vda	0987654323	t	\N	\N	1671020003	\N	\N
4	DV004	Phạm Thị Bốn	f	2000-04-04	2016-09-01	Đoàn viên	1	\N	2026-05-05 18:10:16.190095	\N	2026-05-06 02:34:18.221	1	1671020004	1671020004@dnu.edu.vn	$2a$12$UT.o7yhuxc/TMbQ/s58jjuP5WpyrdKx6b0Qasumc/YktqLpyX/Vda	0987654324	t	\N	\N	1671020004	\N	\N
5	DV005	Hoàng Văn Năm	t	2000-05-05	2016-09-01	Đoàn viên	1	\N	2026-05-05 18:10:16.190095	\N	2026-05-06 03:41:29.001	1	1671020005	1671020005@dnu.edu.vn	$2a$12$UT.o7yhuxc/TMbQ/s58jjuP5WpyrdKx6b0Qasumc/YktqLpyX/Vda	0987654325	t	\N	\N	1671020005	\N	\N
8	DV008	Vũ Văn Tám	t	2000-08-08	2016-09-01	Đoàn viên	1	\N	2026-05-05 18:13:40.868533	\N	2026-05-06 09:30:16.446	1	1671020008	1671020008@dnu.edu.vn	$2a$12$UT.o7yhuxc/TMbQ/s58jjuP5WpyrdKx6b0Qasumc/YktqLpyX/Vda	0987654328	t	\N	\N	1671020008	\N	\N
15	SYS-USER	Nguyễn Thuý Hằng	\N	\N	2026-05-06	\N	1	\N	2026-05-06 13:01:46.117	\N	2026-05-07 10:30:33.957	1	1671020015	user@youthunion.local	$2b$10$wXWMFRiHozTBrTUDO1ZFUOYyKOAtjdxW31XXIeIFpFdid0g8kfGAe	0987654333	t	\N	\N	1671020015	\N	\N
38	DV59365150	Trần Phúc Vinh	\N	\N	\N	\N	1	\N	2026-05-07 13:09:25.361	1	2026-05-07 13:09:25.361	1	23432423	test@example.com	\N	0365331185	f	\N	\N	23432423	\N	\N
22	DV56612836	Nguyễn Hằng	\N	\N	2022-05-11	\N	1	\N	2026-05-07 12:23:35.192	1	2026-05-07 13:17:27.062	1	nguyenhang.12@gmail.com	nguyenhang.12@gmail.com	\N	0986972112	f	\N	\N	1671020104	\N	\N
21	1671020111	Nabi	\N	\N	2026-05-07	\N	1	\N	2026-05-07 12:00:34.692	\N	2026-05-07 13:18:56.717	1	\N	1671020111@gmail.com	\N	0913456789	f	\N	\N	1671020111	\N	\N
20	1671020102	Nguyễn Hằng	\N	\N	2026-05-07	\N	1	\N	2026-05-07 11:55:55.743	\N	2026-05-07 13:19:04.833	1	\N	nguyenthuyhang.1@gmail.com	\N	0986972111	f	\N	\N	1671020102	\N	\N
14	SYS-ADMIN	Nguyễn Thuý Hằng	\N	\N	2026-05-06	\N	1	\N	2026-05-06 13:01:46.042	\N	2026-05-08 14:32:12.471	1	admin	admin@youthunion.local	$2b$10$fR6oKaYtidWKdEwio5WZa.EbZhScdonVTzKN/w3bcssdMGu9Axu.W	0987654334	t	\N	\N	\N	\N	\N
1	DV001	Nguyễn Văn Một	t	2000-01-01	2016-09-01	\N	1	\N	2026-05-05 18:10:16.190095	\N	2026-05-08 14:34:28.019	1	1671020001	1671020001@dnu.edu.vn	$2a$12$UT.o7yhuxc/TMbQ/s58jjuP5WpyrdKx6b0Qasumc/YktqLpyX/Vda	0987654321	t	\N	\N	1671020001	\N	\N
\.


--
-- Name: activities_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.activities_id_seq', 44, true);


--
-- Name: audit_logs_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.audit_logs_id_seq', 1, false);


--
-- Name: cohorts_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.cohorts_id_seq', 12, true);


--
-- Name: content_introducts_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.content_introducts_id_seq', 5, true);


--
-- Name: file_uploads_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.file_uploads_id_seq', 9, true);


--
-- Name: keys_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.keys_id_seq', 3, true);


--
-- Name: member_reviews_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.member_reviews_id_seq', 35, true);


--
-- Name: member_roles_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.member_roles_id_seq', 14, true);


--
-- Name: member_tokens_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.member_tokens_id_seq', 64, true);


--
-- Name: news_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.news_id_seq', 18, true);


--
-- Name: order_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.order_seq', 1, false);


--
-- Name: permissions_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.permissions_id_seq', 1, false);


--
-- Name: role_permissions_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.role_permissions_id_seq', 1, false);


--
-- Name: roles_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.roles_id_seq', 5, true);


--
-- Name: slider_banners_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.slider_banners_id_seq', 6, true);


--
-- Name: youth_union_branches_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.youth_union_branches_id_seq', 9, true);


--
-- Name: youth_union_member_activity_map_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.youth_union_member_activity_map_id_seq', 299, true);


--
-- Name: youth_union_member_activity_maps_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.youth_union_member_activity_maps_id_seq', 8, true);


--
-- Name: youth_union_member_branch_history_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.youth_union_member_branch_history_id_seq', 34, true);


--
-- Name: youth_union_members_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.youth_union_members_id_seq', 38, true);


--
-- Name: activities activities_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.activities
    ADD CONSTRAINT activities_pkey PRIMARY KEY (id);


--
-- Name: addresses addresses_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.addresses
    ADD CONSTRAINT addresses_pkey PRIMARY KEY (id);


--
-- Name: audit_logs audit_logs_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.audit_logs
    ADD CONSTRAINT audit_logs_pkey PRIMARY KEY (id);


--
-- Name: cohorts cohorts_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.cohorts
    ADD CONSTRAINT cohorts_pkey PRIMARY KEY (id);


--
-- Name: content_introducts content_introducts_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.content_introducts
    ADD CONSTRAINT content_introducts_pkey PRIMARY KEY (id);


--
-- Name: file_uploads file_uploads_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.file_uploads
    ADD CONSTRAINT file_uploads_pkey PRIMARY KEY (id);


--
-- Name: keys keys_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.keys
    ADD CONSTRAINT keys_pkey PRIMARY KEY (id);


--
-- Name: member_reviews member_reviews_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.member_reviews
    ADD CONSTRAINT member_reviews_pkey PRIMARY KEY (id);


--
-- Name: member_roles member_roles_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.member_roles
    ADD CONSTRAINT member_roles_pkey PRIMARY KEY (id);


--
-- Name: member_tokens member_tokens_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.member_tokens
    ADD CONSTRAINT member_tokens_pkey PRIMARY KEY (id);


--
-- Name: news news_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.news
    ADD CONSTRAINT news_pkey PRIMARY KEY (id);


--
-- Name: permissions permissions_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.permissions
    ADD CONSTRAINT permissions_pkey PRIMARY KEY (id);


--
-- Name: product_images product_images_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.product_images
    ADD CONSTRAINT product_images_pkey PRIMARY KEY (id);


--
-- Name: refresh_tokens refresh_tokens_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.refresh_tokens
    ADD CONSTRAINT refresh_tokens_pkey PRIMARY KEY (id);


--
-- Name: refresh_tokens refresh_tokens_token_hash_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.refresh_tokens
    ADD CONSTRAINT refresh_tokens_token_hash_key UNIQUE (token_hash);


--
-- Name: role_permissions role_permissions_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.role_permissions
    ADD CONSTRAINT role_permissions_pkey PRIMARY KEY (id);


--
-- Name: roles roles_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.roles
    ADD CONSTRAINT roles_pkey PRIMARY KEY (id);


--
-- Name: slider_banners slider_banners_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.slider_banners
    ADD CONSTRAINT slider_banners_pkey PRIMARY KEY (id);


--
-- Name: youth_union_member_activity_map uq_member_activity; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.youth_union_member_activity_map
    ADD CONSTRAINT uq_member_activity UNIQUE (activity_id, member_id);


--
-- Name: youth_union_members uq_youth_union_members_code; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.youth_union_members
    ADD CONSTRAINT uq_youth_union_members_code UNIQUE (code);


--
-- Name: youth_union_members uq_youth_union_members_email; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.youth_union_members
    ADD CONSTRAINT uq_youth_union_members_email UNIQUE (email);


--
-- Name: youth_union_members uq_youth_union_members_user_name; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.youth_union_members
    ADD CONSTRAINT uq_youth_union_members_user_name UNIQUE (user_name);


--
-- Name: variant_attribute_values variant_attribute_values_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.variant_attribute_values
    ADD CONSTRAINT variant_attribute_values_pkey PRIMARY KEY (variant_id, attribute_value_id);


--
-- Name: youth_union_branches youth_union_branches_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.youth_union_branches
    ADD CONSTRAINT youth_union_branches_pkey PRIMARY KEY (id);


--
-- Name: youth_union_member_activity_map youth_union_member_activity_map_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.youth_union_member_activity_map
    ADD CONSTRAINT youth_union_member_activity_map_pkey PRIMARY KEY (id);


--
-- Name: youth_union_member_activity_maps youth_union_member_activity_maps_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.youth_union_member_activity_maps
    ADD CONSTRAINT youth_union_member_activity_maps_pkey PRIMARY KEY (id);


--
-- Name: youth_union_member_branch_history youth_union_member_branch_history_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.youth_union_member_branch_history
    ADD CONSTRAINT youth_union_member_branch_history_pkey PRIMARY KEY (id);


--
-- Name: youth_union_members youth_union_members_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.youth_union_members
    ADD CONSTRAINT youth_union_members_pkey PRIMARY KEY (id);


--
-- Name: idx_activities_start_date; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_activities_start_date ON public.activities USING btree (start_date);


--
-- Name: idx_activities_status; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_activities_status ON public.activities USING btree (status);


--
-- Name: idx_activities_type; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_activities_type ON public.activities USING btree (activity_type);


--
-- Name: idx_content_introducts_is_active; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_content_introducts_is_active ON public.content_introducts USING btree (is_active);


--
-- Name: idx_file_uploads_branch_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_file_uploads_branch_id ON public.file_uploads USING btree (branch_id);


--
-- Name: idx_file_uploads_member_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_file_uploads_member_id ON public.file_uploads USING btree (member_id);


--
-- Name: idx_file_uploads_uploaded_at; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_file_uploads_uploaded_at ON public.file_uploads USING btree (uploaded_at DESC);


--
-- Name: idx_keys_member_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_keys_member_id ON public.keys USING btree (member_id);


--
-- Name: idx_keys_member_revoke; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_keys_member_revoke ON public.keys USING btree (member_id, is_revoke);


--
-- Name: idx_keys_token; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_keys_token ON public.keys USING btree (token);


--
-- Name: idx_map_activity_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_map_activity_id ON public.youth_union_member_activity_map USING btree (activity_id);


--
-- Name: idx_map_branch_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_map_branch_id ON public.youth_union_member_activity_map USING btree (branch_id);


--
-- Name: idx_map_member_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_map_member_id ON public.youth_union_member_activity_map USING btree (member_id);


--
-- Name: idx_map_registered_at; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_map_registered_at ON public.youth_union_member_activity_map USING btree (registered_at);


--
-- Name: idx_member_tokens_member_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_member_tokens_member_id ON public.member_tokens USING btree (member_id);


--
-- Name: idx_news_created_at; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_news_created_at ON public.news USING btree (created_at DESC);


--
-- Name: idx_news_status; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_news_status ON public.news USING btree (status);


--
-- Name: idx_reg_activity_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_reg_activity_id ON public.youth_union_member_activity_map USING btree (activity_id);


--
-- Name: idx_reg_approval_status; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_reg_approval_status ON public.youth_union_member_activity_map USING btree (approval_status);


--
-- Name: idx_reg_created_at; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_reg_created_at ON public.youth_union_member_activity_map USING btree (created_at DESC);


--
-- Name: idx_reg_is_archived; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_reg_is_archived ON public.youth_union_member_activity_map USING btree (is_archived);


--
-- Name: idx_reg_member_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_reg_member_id ON public.youth_union_member_activity_map USING btree (member_id);


--
-- Name: idx_slider_banners_display_order; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_slider_banners_display_order ON public.slider_banners USING btree (display_order);


--
-- Name: idx_youth_union_members_email; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_youth_union_members_email ON public.youth_union_members USING btree (email);


--
-- Name: idx_youth_union_members_student_code; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_youth_union_members_student_code ON public.youth_union_members USING btree (student_code);


--
-- Name: idx_youth_union_members_user_name; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_youth_union_members_user_name ON public.youth_union_members USING btree (user_name);


--
-- Name: idx_yub_established_date; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_yub_established_date ON public.youth_union_branches USING btree (established_date);


--
-- Name: idx_yub_status; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_yub_status ON public.youth_union_branches USING btree (status);


--
-- Name: uq_activities_code; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX uq_activities_code ON public.activities USING btree (code);


--
-- Name: uq_keys_member_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX uq_keys_member_id ON public.keys USING btree (member_id);


--
-- Name: uq_member_roles_member_role; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX uq_member_roles_member_role ON public.member_roles USING btree (member_id, role_id);


--
-- Name: uq_role_permissions_role_permission; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX uq_role_permissions_role_permission ON public.role_permissions USING btree (role_id, permission_id);


--
-- Name: youth_union_member_activity_maps fk_activity_map_activity; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.youth_union_member_activity_maps
    ADD CONSTRAINT fk_activity_map_activity FOREIGN KEY (activity_id) REFERENCES public.activities(id) ON DELETE CASCADE;


--
-- Name: youth_union_member_activity_maps fk_activity_map_member; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.youth_union_member_activity_maps
    ADD CONSTRAINT fk_activity_map_member FOREIGN KEY (member_id) REFERENCES public.youth_union_members(id) ON DELETE CASCADE;


--
-- Name: audit_logs fk_audit_logs_member; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.audit_logs
    ADD CONSTRAINT fk_audit_logs_member FOREIGN KEY (member_id) REFERENCES public.youth_union_members(id) ON DELETE SET NULL;


--
-- Name: file_uploads fk_file_uploads_branch; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.file_uploads
    ADD CONSTRAINT fk_file_uploads_branch FOREIGN KEY (branch_id) REFERENCES public.youth_union_branches(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: file_uploads fk_file_uploads_member; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.file_uploads
    ADD CONSTRAINT fk_file_uploads_member FOREIGN KEY (member_id) REFERENCES public.youth_union_members(id) ON DELETE SET NULL;


--
-- Name: keys fk_keys_member; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.keys
    ADD CONSTRAINT fk_keys_member FOREIGN KEY (member_id) REFERENCES public.youth_union_members(id) ON DELETE CASCADE;


--
-- Name: youth_union_member_activity_map fk_map_branch; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.youth_union_member_activity_map
    ADD CONSTRAINT fk_map_branch FOREIGN KEY (branch_id) REFERENCES public.youth_union_branches(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: member_reviews fk_member_reviews_member; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.member_reviews
    ADD CONSTRAINT fk_member_reviews_member FOREIGN KEY (member_id) REFERENCES public.youth_union_members(id) ON DELETE CASCADE;


--
-- Name: member_roles fk_member_roles_member; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.member_roles
    ADD CONSTRAINT fk_member_roles_member FOREIGN KEY (member_id) REFERENCES public.youth_union_members(id) ON DELETE CASCADE;


--
-- Name: member_roles fk_member_roles_role; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.member_roles
    ADD CONSTRAINT fk_member_roles_role FOREIGN KEY (role_id) REFERENCES public.roles(id) ON DELETE CASCADE;


--
-- Name: member_tokens fk_member_tokens_member; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.member_tokens
    ADD CONSTRAINT fk_member_tokens_member FOREIGN KEY (member_id) REFERENCES public.youth_union_members(id) ON DELETE CASCADE;


--
-- Name: role_permissions fk_role_permissions_permission; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.role_permissions
    ADD CONSTRAINT fk_role_permissions_permission FOREIGN KEY (permission_id) REFERENCES public.permissions(id) ON DELETE CASCADE;


--
-- Name: role_permissions fk_role_permissions_role; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.role_permissions
    ADD CONSTRAINT fk_role_permissions_role FOREIGN KEY (role_id) REFERENCES public.roles(id) ON DELETE CASCADE;


--
-- Name: youth_union_branches fk_yub_president; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.youth_union_branches
    ADD CONSTRAINT fk_yub_president FOREIGN KEY (president_id) REFERENCES public.youth_union_members(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: youth_union_branches fk_yub_secretary; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.youth_union_branches
    ADD CONSTRAINT fk_yub_secretary FOREIGN KEY (secretary_id) REFERENCES public.youth_union_members(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: youth_union_branches fk_yub_vice_secretary; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.youth_union_branches
    ADD CONSTRAINT fk_yub_vice_secretary FOREIGN KEY (vice_secretary_id) REFERENCES public.youth_union_members(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: youth_union_branches youth_union_branches_cohort_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.youth_union_branches
    ADD CONSTRAINT youth_union_branches_cohort_id_fkey FOREIGN KEY (cohort_id) REFERENCES public.cohorts(id);


--
-- Name: youth_union_member_activity_map youth_union_member_activity_map_activity_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.youth_union_member_activity_map
    ADD CONSTRAINT youth_union_member_activity_map_activity_id_fkey FOREIGN KEY (activity_id) REFERENCES public.activities(id) ON DELETE CASCADE;


--
-- Name: youth_union_member_activity_map youth_union_member_activity_map_member_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.youth_union_member_activity_map
    ADD CONSTRAINT youth_union_member_activity_map_member_id_fkey FOREIGN KEY (member_id) REFERENCES public.youth_union_members(id) ON DELETE CASCADE;


--
-- Name: youth_union_member_branch_history youth_union_member_branch_history_branch_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.youth_union_member_branch_history
    ADD CONSTRAINT youth_union_member_branch_history_branch_id_fkey FOREIGN KEY (branch_id) REFERENCES public.youth_union_branches(id);


--
-- Name: youth_union_member_branch_history youth_union_member_branch_history_member_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.youth_union_member_branch_history
    ADD CONSTRAINT youth_union_member_branch_history_member_id_fkey FOREIGN KEY (member_id) REFERENCES public.youth_union_members(id);


--
-- Name: SCHEMA public; Type: ACL; Schema: -; Owner: postgres
--

REVOKE USAGE ON SCHEMA public FROM PUBLIC;


--
-- PostgreSQL database dump complete
--

\unrestrict jd0H8pOgQOHA4SxBf0wybDRqtHmPGUyQUqMQVXUalQoiCgGf7wBJOm7Bi5sKy8p

