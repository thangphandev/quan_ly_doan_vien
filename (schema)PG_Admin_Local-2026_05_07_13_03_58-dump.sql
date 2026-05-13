--
-- PostgreSQL database dump
--

\restrict U2IhQeMwHgYubVznWetQdMxFrwX5hAfehdc1ul1tVpgElflSAlGcLmlHjBCncUY

-- Dumped from database version 16.13 (Debian 16.13-1.pgdg13+1)
-- Dumped by pg_dump version 17.7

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

SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: activities; Type: TABLE; Schema: public; Owner: admin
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


ALTER TABLE public.activities OWNER TO admin;

--
-- Name: activities_id_seq; Type: SEQUENCE; Schema: public; Owner: admin
--

CREATE SEQUENCE public.activities_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.activities_id_seq OWNER TO admin;

--
-- Name: activities_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: admin
--

ALTER SEQUENCE public.activities_id_seq OWNED BY public.activities.id;


--
-- Name: audit_logs; Type: TABLE; Schema: public; Owner: admin
--

CREATE TABLE public.audit_logs (
    id integer NOT NULL,
    member_id integer,
    action character varying(255),
    detail text,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP
);


ALTER TABLE public.audit_logs OWNER TO admin;

--
-- Name: audit_logs_id_seq; Type: SEQUENCE; Schema: public; Owner: admin
--

CREATE SEQUENCE public.audit_logs_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.audit_logs_id_seq OWNER TO admin;

--
-- Name: audit_logs_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: admin
--

ALTER SEQUENCE public.audit_logs_id_seq OWNED BY public.audit_logs.id;


--
-- Name: cohorts; Type: TABLE; Schema: public; Owner: admin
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


ALTER TABLE public.cohorts OWNER TO admin;

--
-- Name: cohorts_id_seq; Type: SEQUENCE; Schema: public; Owner: admin
--

CREATE SEQUENCE public.cohorts_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.cohorts_id_seq OWNER TO admin;

--
-- Name: cohorts_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: admin
--

ALTER SEQUENCE public.cohorts_id_seq OWNED BY public.cohorts.id;


--
-- Name: content_introducts; Type: TABLE; Schema: public; Owner: admin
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


ALTER TABLE public.content_introducts OWNER TO admin;

--
-- Name: content_introducts_id_seq; Type: SEQUENCE; Schema: public; Owner: admin
--

CREATE SEQUENCE public.content_introducts_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.content_introducts_id_seq OWNER TO admin;

--
-- Name: content_introducts_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: admin
--

ALTER SEQUENCE public.content_introducts_id_seq OWNED BY public.content_introducts.id;


--
-- Name: file_uploads; Type: TABLE; Schema: public; Owner: admin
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


ALTER TABLE public.file_uploads OWNER TO admin;

--
-- Name: file_uploads_id_seq; Type: SEQUENCE; Schema: public; Owner: admin
--

CREATE SEQUENCE public.file_uploads_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.file_uploads_id_seq OWNER TO admin;

--
-- Name: file_uploads_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: admin
--

ALTER SEQUENCE public.file_uploads_id_seq OWNED BY public.file_uploads.id;


--
-- Name: keys; Type: TABLE; Schema: public; Owner: admin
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


ALTER TABLE public.keys OWNER TO admin;

--
-- Name: keys_id_seq; Type: SEQUENCE; Schema: public; Owner: admin
--

CREATE SEQUENCE public.keys_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.keys_id_seq OWNER TO admin;

--
-- Name: keys_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: admin
--

ALTER SEQUENCE public.keys_id_seq OWNED BY public.keys.id;


--
-- Name: member_reviews; Type: TABLE; Schema: public; Owner: admin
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


ALTER TABLE public.member_reviews OWNER TO admin;

--
-- Name: member_reviews_id_seq; Type: SEQUENCE; Schema: public; Owner: admin
--

CREATE SEQUENCE public.member_reviews_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.member_reviews_id_seq OWNER TO admin;

--
-- Name: member_reviews_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: admin
--

ALTER SEQUENCE public.member_reviews_id_seq OWNED BY public.member_reviews.id;


--
-- Name: member_roles; Type: TABLE; Schema: public; Owner: admin
--

CREATE TABLE public.member_roles (
    id integer NOT NULL,
    role_id integer,
    member_id integer,
    assigned_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP
);


ALTER TABLE public.member_roles OWNER TO admin;

--
-- Name: member_roles_id_seq; Type: SEQUENCE; Schema: public; Owner: admin
--

CREATE SEQUENCE public.member_roles_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.member_roles_id_seq OWNER TO admin;

--
-- Name: member_roles_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: admin
--

ALTER SEQUENCE public.member_roles_id_seq OWNED BY public.member_roles.id;


--
-- Name: member_tokens; Type: TABLE; Schema: public; Owner: admin
--

CREATE TABLE public.member_tokens (
    id integer NOT NULL,
    member_id integer,
    name character varying(100),
    login_provider text,
    value text,
    modified_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP
);


ALTER TABLE public.member_tokens OWNER TO admin;

--
-- Name: member_tokens_id_seq; Type: SEQUENCE; Schema: public; Owner: admin
--

CREATE SEQUENCE public.member_tokens_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.member_tokens_id_seq OWNER TO admin;

--
-- Name: member_tokens_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: admin
--

ALTER SEQUENCE public.member_tokens_id_seq OWNED BY public.member_tokens.id;


--
-- Name: news; Type: TABLE; Schema: public; Owner: admin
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


ALTER TABLE public.news OWNER TO admin;

--
-- Name: news_id_seq; Type: SEQUENCE; Schema: public; Owner: admin
--

CREATE SEQUENCE public.news_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.news_id_seq OWNER TO admin;

--
-- Name: news_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: admin
--

ALTER SEQUENCE public.news_id_seq OWNED BY public.news.id;


--
-- Name: permissions; Type: TABLE; Schema: public; Owner: admin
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


ALTER TABLE public.permissions OWNER TO admin;

--
-- Name: permissions_id_seq; Type: SEQUENCE; Schema: public; Owner: admin
--

CREATE SEQUENCE public.permissions_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.permissions_id_seq OWNER TO admin;

--
-- Name: permissions_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: admin
--

ALTER SEQUENCE public.permissions_id_seq OWNED BY public.permissions.id;


--
-- Name: role_permissions; Type: TABLE; Schema: public; Owner: admin
--

CREATE TABLE public.role_permissions (
    id integer NOT NULL,
    role_id integer,
    permission_id integer,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP
);


ALTER TABLE public.role_permissions OWNER TO admin;

--
-- Name: role_permissions_id_seq; Type: SEQUENCE; Schema: public; Owner: admin
--

CREATE SEQUENCE public.role_permissions_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.role_permissions_id_seq OWNER TO admin;

--
-- Name: role_permissions_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: admin
--

ALTER SEQUENCE public.role_permissions_id_seq OWNED BY public.role_permissions.id;


--
-- Name: roles; Type: TABLE; Schema: public; Owner: admin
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


ALTER TABLE public.roles OWNER TO admin;

--
-- Name: roles_id_seq; Type: SEQUENCE; Schema: public; Owner: admin
--

CREATE SEQUENCE public.roles_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.roles_id_seq OWNER TO admin;

--
-- Name: roles_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: admin
--

ALTER SEQUENCE public.roles_id_seq OWNED BY public.roles.id;


--
-- Name: slider_banners; Type: TABLE; Schema: public; Owner: admin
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


ALTER TABLE public.slider_banners OWNER TO admin;

--
-- Name: slider_banners_id_seq; Type: SEQUENCE; Schema: public; Owner: admin
--

CREATE SEQUENCE public.slider_banners_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.slider_banners_id_seq OWNER TO admin;

--
-- Name: slider_banners_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: admin
--

ALTER SEQUENCE public.slider_banners_id_seq OWNED BY public.slider_banners.id;


--
-- Name: youth_union_branches; Type: TABLE; Schema: public; Owner: admin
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


ALTER TABLE public.youth_union_branches OWNER TO admin;

--
-- Name: youth_union_branches_id_seq; Type: SEQUENCE; Schema: public; Owner: admin
--

CREATE SEQUENCE public.youth_union_branches_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.youth_union_branches_id_seq OWNER TO admin;

--
-- Name: youth_union_branches_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: admin
--

ALTER SEQUENCE public.youth_union_branches_id_seq OWNED BY public.youth_union_branches.id;


--
-- Name: youth_union_member_activity_map; Type: TABLE; Schema: public; Owner: admin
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


ALTER TABLE public.youth_union_member_activity_map OWNER TO admin;

--
-- Name: youth_union_member_activity_map_id_seq; Type: SEQUENCE; Schema: public; Owner: admin
--

CREATE SEQUENCE public.youth_union_member_activity_map_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.youth_union_member_activity_map_id_seq OWNER TO admin;

--
-- Name: youth_union_member_activity_map_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: admin
--

ALTER SEQUENCE public.youth_union_member_activity_map_id_seq OWNED BY public.youth_union_member_activity_map.id;


--
-- Name: youth_union_member_activity_maps; Type: TABLE; Schema: public; Owner: admin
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


ALTER TABLE public.youth_union_member_activity_maps OWNER TO admin;

--
-- Name: youth_union_member_activity_maps_id_seq; Type: SEQUENCE; Schema: public; Owner: admin
--

CREATE SEQUENCE public.youth_union_member_activity_maps_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.youth_union_member_activity_maps_id_seq OWNER TO admin;

--
-- Name: youth_union_member_activity_maps_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: admin
--

ALTER SEQUENCE public.youth_union_member_activity_maps_id_seq OWNED BY public.youth_union_member_activity_maps.id;


--
-- Name: youth_union_member_branch_history; Type: TABLE; Schema: public; Owner: admin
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


ALTER TABLE public.youth_union_member_branch_history OWNER TO admin;

--
-- Name: youth_union_member_branch_history_id_seq; Type: SEQUENCE; Schema: public; Owner: admin
--

CREATE SEQUENCE public.youth_union_member_branch_history_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.youth_union_member_branch_history_id_seq OWNER TO admin;

--
-- Name: youth_union_member_branch_history_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: admin
--

ALTER SEQUENCE public.youth_union_member_branch_history_id_seq OWNED BY public.youth_union_member_branch_history.id;


--
-- Name: youth_union_members; Type: TABLE; Schema: public; Owner: admin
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


ALTER TABLE public.youth_union_members OWNER TO admin;

--
-- Name: youth_union_members_id_seq; Type: SEQUENCE; Schema: public; Owner: admin
--

CREATE SEQUENCE public.youth_union_members_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.youth_union_members_id_seq OWNER TO admin;

--
-- Name: youth_union_members_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: admin
--

ALTER SEQUENCE public.youth_union_members_id_seq OWNED BY public.youth_union_members.id;


--
-- Name: activities id; Type: DEFAULT; Schema: public; Owner: admin
--

ALTER TABLE ONLY public.activities ALTER COLUMN id SET DEFAULT nextval('public.activities_id_seq'::regclass);


--
-- Name: audit_logs id; Type: DEFAULT; Schema: public; Owner: admin
--

ALTER TABLE ONLY public.audit_logs ALTER COLUMN id SET DEFAULT nextval('public.audit_logs_id_seq'::regclass);


--
-- Name: cohorts id; Type: DEFAULT; Schema: public; Owner: admin
--

ALTER TABLE ONLY public.cohorts ALTER COLUMN id SET DEFAULT nextval('public.cohorts_id_seq'::regclass);


--
-- Name: content_introducts id; Type: DEFAULT; Schema: public; Owner: admin
--

ALTER TABLE ONLY public.content_introducts ALTER COLUMN id SET DEFAULT nextval('public.content_introducts_id_seq'::regclass);


--
-- Name: file_uploads id; Type: DEFAULT; Schema: public; Owner: admin
--

ALTER TABLE ONLY public.file_uploads ALTER COLUMN id SET DEFAULT nextval('public.file_uploads_id_seq'::regclass);


--
-- Name: keys id; Type: DEFAULT; Schema: public; Owner: admin
--

ALTER TABLE ONLY public.keys ALTER COLUMN id SET DEFAULT nextval('public.keys_id_seq'::regclass);


--
-- Name: member_reviews id; Type: DEFAULT; Schema: public; Owner: admin
--

ALTER TABLE ONLY public.member_reviews ALTER COLUMN id SET DEFAULT nextval('public.member_reviews_id_seq'::regclass);


--
-- Name: member_roles id; Type: DEFAULT; Schema: public; Owner: admin
--

ALTER TABLE ONLY public.member_roles ALTER COLUMN id SET DEFAULT nextval('public.member_roles_id_seq'::regclass);


--
-- Name: member_tokens id; Type: DEFAULT; Schema: public; Owner: admin
--

ALTER TABLE ONLY public.member_tokens ALTER COLUMN id SET DEFAULT nextval('public.member_tokens_id_seq'::regclass);


--
-- Name: news id; Type: DEFAULT; Schema: public; Owner: admin
--

ALTER TABLE ONLY public.news ALTER COLUMN id SET DEFAULT nextval('public.news_id_seq'::regclass);


--
-- Name: permissions id; Type: DEFAULT; Schema: public; Owner: admin
--

ALTER TABLE ONLY public.permissions ALTER COLUMN id SET DEFAULT nextval('public.permissions_id_seq'::regclass);


--
-- Name: role_permissions id; Type: DEFAULT; Schema: public; Owner: admin
--

ALTER TABLE ONLY public.role_permissions ALTER COLUMN id SET DEFAULT nextval('public.role_permissions_id_seq'::regclass);


--
-- Name: roles id; Type: DEFAULT; Schema: public; Owner: admin
--

ALTER TABLE ONLY public.roles ALTER COLUMN id SET DEFAULT nextval('public.roles_id_seq'::regclass);


--
-- Name: slider_banners id; Type: DEFAULT; Schema: public; Owner: admin
--

ALTER TABLE ONLY public.slider_banners ALTER COLUMN id SET DEFAULT nextval('public.slider_banners_id_seq'::regclass);


--
-- Name: youth_union_branches id; Type: DEFAULT; Schema: public; Owner: admin
--

ALTER TABLE ONLY public.youth_union_branches ALTER COLUMN id SET DEFAULT nextval('public.youth_union_branches_id_seq'::regclass);


--
-- Name: youth_union_member_activity_map id; Type: DEFAULT; Schema: public; Owner: admin
--

ALTER TABLE ONLY public.youth_union_member_activity_map ALTER COLUMN id SET DEFAULT nextval('public.youth_union_member_activity_map_id_seq'::regclass);


--
-- Name: youth_union_member_activity_maps id; Type: DEFAULT; Schema: public; Owner: admin
--

ALTER TABLE ONLY public.youth_union_member_activity_maps ALTER COLUMN id SET DEFAULT nextval('public.youth_union_member_activity_maps_id_seq'::regclass);


--
-- Name: youth_union_member_branch_history id; Type: DEFAULT; Schema: public; Owner: admin
--

ALTER TABLE ONLY public.youth_union_member_branch_history ALTER COLUMN id SET DEFAULT nextval('public.youth_union_member_branch_history_id_seq'::regclass);


--
-- Name: youth_union_members id; Type: DEFAULT; Schema: public; Owner: admin
--

ALTER TABLE ONLY public.youth_union_members ALTER COLUMN id SET DEFAULT nextval('public.youth_union_members_id_seq'::regclass);


--
-- Name: activities activities_pkey; Type: CONSTRAINT; Schema: public; Owner: admin
--

ALTER TABLE ONLY public.activities
    ADD CONSTRAINT activities_pkey PRIMARY KEY (id);


--
-- Name: audit_logs audit_logs_pkey; Type: CONSTRAINT; Schema: public; Owner: admin
--

ALTER TABLE ONLY public.audit_logs
    ADD CONSTRAINT audit_logs_pkey PRIMARY KEY (id);


--
-- Name: cohorts cohorts_pkey; Type: CONSTRAINT; Schema: public; Owner: admin
--

ALTER TABLE ONLY public.cohorts
    ADD CONSTRAINT cohorts_pkey PRIMARY KEY (id);


--
-- Name: content_introducts content_introducts_pkey; Type: CONSTRAINT; Schema: public; Owner: admin
--

ALTER TABLE ONLY public.content_introducts
    ADD CONSTRAINT content_introducts_pkey PRIMARY KEY (id);


--
-- Name: file_uploads file_uploads_pkey; Type: CONSTRAINT; Schema: public; Owner: admin
--

ALTER TABLE ONLY public.file_uploads
    ADD CONSTRAINT file_uploads_pkey PRIMARY KEY (id);


--
-- Name: keys keys_pkey; Type: CONSTRAINT; Schema: public; Owner: admin
--

ALTER TABLE ONLY public.keys
    ADD CONSTRAINT keys_pkey PRIMARY KEY (id);


--
-- Name: member_reviews member_reviews_pkey; Type: CONSTRAINT; Schema: public; Owner: admin
--

ALTER TABLE ONLY public.member_reviews
    ADD CONSTRAINT member_reviews_pkey PRIMARY KEY (id);


--
-- Name: member_roles member_roles_pkey; Type: CONSTRAINT; Schema: public; Owner: admin
--

ALTER TABLE ONLY public.member_roles
    ADD CONSTRAINT member_roles_pkey PRIMARY KEY (id);


--
-- Name: member_tokens member_tokens_pkey; Type: CONSTRAINT; Schema: public; Owner: admin
--

ALTER TABLE ONLY public.member_tokens
    ADD CONSTRAINT member_tokens_pkey PRIMARY KEY (id);


--
-- Name: news news_pkey; Type: CONSTRAINT; Schema: public; Owner: admin
--

ALTER TABLE ONLY public.news
    ADD CONSTRAINT news_pkey PRIMARY KEY (id);


--
-- Name: permissions permissions_pkey; Type: CONSTRAINT; Schema: public; Owner: admin
--

ALTER TABLE ONLY public.permissions
    ADD CONSTRAINT permissions_pkey PRIMARY KEY (id);


--
-- Name: role_permissions role_permissions_pkey; Type: CONSTRAINT; Schema: public; Owner: admin
--

ALTER TABLE ONLY public.role_permissions
    ADD CONSTRAINT role_permissions_pkey PRIMARY KEY (id);


--
-- Name: roles roles_pkey; Type: CONSTRAINT; Schema: public; Owner: admin
--

ALTER TABLE ONLY public.roles
    ADD CONSTRAINT roles_pkey PRIMARY KEY (id);


--
-- Name: slider_banners slider_banners_pkey; Type: CONSTRAINT; Schema: public; Owner: admin
--

ALTER TABLE ONLY public.slider_banners
    ADD CONSTRAINT slider_banners_pkey PRIMARY KEY (id);


--
-- Name: youth_union_member_activity_map uq_member_activity; Type: CONSTRAINT; Schema: public; Owner: admin
--

ALTER TABLE ONLY public.youth_union_member_activity_map
    ADD CONSTRAINT uq_member_activity UNIQUE (activity_id, member_id);


--
-- Name: youth_union_members uq_youth_union_members_code; Type: CONSTRAINT; Schema: public; Owner: admin
--

ALTER TABLE ONLY public.youth_union_members
    ADD CONSTRAINT uq_youth_union_members_code UNIQUE (code);


--
-- Name: youth_union_members uq_youth_union_members_email; Type: CONSTRAINT; Schema: public; Owner: admin
--

ALTER TABLE ONLY public.youth_union_members
    ADD CONSTRAINT uq_youth_union_members_email UNIQUE (email);


--
-- Name: youth_union_members uq_youth_union_members_user_name; Type: CONSTRAINT; Schema: public; Owner: admin
--

ALTER TABLE ONLY public.youth_union_members
    ADD CONSTRAINT uq_youth_union_members_user_name UNIQUE (user_name);


--
-- Name: youth_union_branches youth_union_branches_pkey; Type: CONSTRAINT; Schema: public; Owner: admin
--

ALTER TABLE ONLY public.youth_union_branches
    ADD CONSTRAINT youth_union_branches_pkey PRIMARY KEY (id);


--
-- Name: youth_union_member_activity_map youth_union_member_activity_map_pkey; Type: CONSTRAINT; Schema: public; Owner: admin
--

ALTER TABLE ONLY public.youth_union_member_activity_map
    ADD CONSTRAINT youth_union_member_activity_map_pkey PRIMARY KEY (id);


--
-- Name: youth_union_member_activity_maps youth_union_member_activity_maps_pkey; Type: CONSTRAINT; Schema: public; Owner: admin
--

ALTER TABLE ONLY public.youth_union_member_activity_maps
    ADD CONSTRAINT youth_union_member_activity_maps_pkey PRIMARY KEY (id);


--
-- Name: youth_union_member_branch_history youth_union_member_branch_history_pkey; Type: CONSTRAINT; Schema: public; Owner: admin
--

ALTER TABLE ONLY public.youth_union_member_branch_history
    ADD CONSTRAINT youth_union_member_branch_history_pkey PRIMARY KEY (id);


--
-- Name: youth_union_members youth_union_members_pkey; Type: CONSTRAINT; Schema: public; Owner: admin
--

ALTER TABLE ONLY public.youth_union_members
    ADD CONSTRAINT youth_union_members_pkey PRIMARY KEY (id);


--
-- Name: idx_activities_start_date; Type: INDEX; Schema: public; Owner: admin
--

CREATE INDEX idx_activities_start_date ON public.activities USING btree (start_date);


--
-- Name: idx_activities_status; Type: INDEX; Schema: public; Owner: admin
--

CREATE INDEX idx_activities_status ON public.activities USING btree (status);


--
-- Name: idx_activities_type; Type: INDEX; Schema: public; Owner: admin
--

CREATE INDEX idx_activities_type ON public.activities USING btree (activity_type);


--
-- Name: idx_content_introducts_is_active; Type: INDEX; Schema: public; Owner: admin
--

CREATE INDEX idx_content_introducts_is_active ON public.content_introducts USING btree (is_active);


--
-- Name: idx_file_uploads_branch_id; Type: INDEX; Schema: public; Owner: admin
--

CREATE INDEX idx_file_uploads_branch_id ON public.file_uploads USING btree (branch_id);


--
-- Name: idx_file_uploads_member_id; Type: INDEX; Schema: public; Owner: admin
--

CREATE INDEX idx_file_uploads_member_id ON public.file_uploads USING btree (member_id);


--
-- Name: idx_file_uploads_uploaded_at; Type: INDEX; Schema: public; Owner: admin
--

CREATE INDEX idx_file_uploads_uploaded_at ON public.file_uploads USING btree (uploaded_at DESC);


--
-- Name: idx_keys_member_id; Type: INDEX; Schema: public; Owner: admin
--

CREATE INDEX idx_keys_member_id ON public.keys USING btree (member_id);


--
-- Name: idx_keys_member_revoke; Type: INDEX; Schema: public; Owner: admin
--

CREATE INDEX idx_keys_member_revoke ON public.keys USING btree (member_id, is_revoke);


--
-- Name: idx_keys_token; Type: INDEX; Schema: public; Owner: admin
--

CREATE INDEX idx_keys_token ON public.keys USING btree (token);


--
-- Name: idx_map_activity_id; Type: INDEX; Schema: public; Owner: admin
--

CREATE INDEX idx_map_activity_id ON public.youth_union_member_activity_map USING btree (activity_id);


--
-- Name: idx_map_branch_id; Type: INDEX; Schema: public; Owner: admin
--

CREATE INDEX idx_map_branch_id ON public.youth_union_member_activity_map USING btree (branch_id);


--
-- Name: idx_map_member_id; Type: INDEX; Schema: public; Owner: admin
--

CREATE INDEX idx_map_member_id ON public.youth_union_member_activity_map USING btree (member_id);


--
-- Name: idx_map_registered_at; Type: INDEX; Schema: public; Owner: admin
--

CREATE INDEX idx_map_registered_at ON public.youth_union_member_activity_map USING btree (registered_at);


--
-- Name: idx_member_tokens_member_id; Type: INDEX; Schema: public; Owner: admin
--

CREATE INDEX idx_member_tokens_member_id ON public.member_tokens USING btree (member_id);


--
-- Name: idx_news_created_at; Type: INDEX; Schema: public; Owner: admin
--

CREATE INDEX idx_news_created_at ON public.news USING btree (created_at DESC);


--
-- Name: idx_news_status; Type: INDEX; Schema: public; Owner: admin
--

CREATE INDEX idx_news_status ON public.news USING btree (status);


--
-- Name: idx_reg_activity_id; Type: INDEX; Schema: public; Owner: admin
--

CREATE INDEX idx_reg_activity_id ON public.youth_union_member_activity_map USING btree (activity_id);


--
-- Name: idx_reg_approval_status; Type: INDEX; Schema: public; Owner: admin
--

CREATE INDEX idx_reg_approval_status ON public.youth_union_member_activity_map USING btree (approval_status);


--
-- Name: idx_reg_created_at; Type: INDEX; Schema: public; Owner: admin
--

CREATE INDEX idx_reg_created_at ON public.youth_union_member_activity_map USING btree (created_at DESC);


--
-- Name: idx_reg_is_archived; Type: INDEX; Schema: public; Owner: admin
--

CREATE INDEX idx_reg_is_archived ON public.youth_union_member_activity_map USING btree (is_archived);


--
-- Name: idx_reg_member_id; Type: INDEX; Schema: public; Owner: admin
--

CREATE INDEX idx_reg_member_id ON public.youth_union_member_activity_map USING btree (member_id);


--
-- Name: idx_slider_banners_display_order; Type: INDEX; Schema: public; Owner: admin
--

CREATE INDEX idx_slider_banners_display_order ON public.slider_banners USING btree (display_order);


--
-- Name: idx_youth_union_members_email; Type: INDEX; Schema: public; Owner: admin
--

CREATE INDEX idx_youth_union_members_email ON public.youth_union_members USING btree (email);


--
-- Name: idx_youth_union_members_student_code; Type: INDEX; Schema: public; Owner: admin
--

CREATE INDEX idx_youth_union_members_student_code ON public.youth_union_members USING btree (student_code);


--
-- Name: idx_youth_union_members_user_name; Type: INDEX; Schema: public; Owner: admin
--

CREATE INDEX idx_youth_union_members_user_name ON public.youth_union_members USING btree (user_name);


--
-- Name: idx_yub_established_date; Type: INDEX; Schema: public; Owner: admin
--

CREATE INDEX idx_yub_established_date ON public.youth_union_branches USING btree (established_date);


--
-- Name: idx_yub_status; Type: INDEX; Schema: public; Owner: admin
--

CREATE INDEX idx_yub_status ON public.youth_union_branches USING btree (status);


--
-- Name: uq_activities_code; Type: INDEX; Schema: public; Owner: admin
--

CREATE UNIQUE INDEX uq_activities_code ON public.activities USING btree (code);


--
-- Name: uq_keys_member_id; Type: INDEX; Schema: public; Owner: admin
--

CREATE UNIQUE INDEX uq_keys_member_id ON public.keys USING btree (member_id);


--
-- Name: uq_member_roles_member_role; Type: INDEX; Schema: public; Owner: admin
--

CREATE UNIQUE INDEX uq_member_roles_member_role ON public.member_roles USING btree (member_id, role_id);


--
-- Name: uq_role_permissions_role_permission; Type: INDEX; Schema: public; Owner: admin
--

CREATE UNIQUE INDEX uq_role_permissions_role_permission ON public.role_permissions USING btree (role_id, permission_id);


--
-- Name: youth_union_member_activity_maps fk_activity_map_activity; Type: FK CONSTRAINT; Schema: public; Owner: admin
--

ALTER TABLE ONLY public.youth_union_member_activity_maps
    ADD CONSTRAINT fk_activity_map_activity FOREIGN KEY (activity_id) REFERENCES public.activities(id) ON DELETE CASCADE;


--
-- Name: youth_union_member_activity_maps fk_activity_map_member; Type: FK CONSTRAINT; Schema: public; Owner: admin
--

ALTER TABLE ONLY public.youth_union_member_activity_maps
    ADD CONSTRAINT fk_activity_map_member FOREIGN KEY (member_id) REFERENCES public.youth_union_members(id) ON DELETE CASCADE;


--
-- Name: audit_logs fk_audit_logs_member; Type: FK CONSTRAINT; Schema: public; Owner: admin
--

ALTER TABLE ONLY public.audit_logs
    ADD CONSTRAINT fk_audit_logs_member FOREIGN KEY (member_id) REFERENCES public.youth_union_members(id) ON DELETE SET NULL;


--
-- Name: file_uploads fk_file_uploads_branch; Type: FK CONSTRAINT; Schema: public; Owner: admin
--

ALTER TABLE ONLY public.file_uploads
    ADD CONSTRAINT fk_file_uploads_branch FOREIGN KEY (branch_id) REFERENCES public.youth_union_branches(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: file_uploads fk_file_uploads_member; Type: FK CONSTRAINT; Schema: public; Owner: admin
--

ALTER TABLE ONLY public.file_uploads
    ADD CONSTRAINT fk_file_uploads_member FOREIGN KEY (member_id) REFERENCES public.youth_union_members(id) ON DELETE SET NULL;


--
-- Name: keys fk_keys_member; Type: FK CONSTRAINT; Schema: public; Owner: admin
--

ALTER TABLE ONLY public.keys
    ADD CONSTRAINT fk_keys_member FOREIGN KEY (member_id) REFERENCES public.youth_union_members(id) ON DELETE CASCADE;


--
-- Name: youth_union_member_activity_map fk_map_branch; Type: FK CONSTRAINT; Schema: public; Owner: admin
--

ALTER TABLE ONLY public.youth_union_member_activity_map
    ADD CONSTRAINT fk_map_branch FOREIGN KEY (branch_id) REFERENCES public.youth_union_branches(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: member_reviews fk_member_reviews_member; Type: FK CONSTRAINT; Schema: public; Owner: admin
--

ALTER TABLE ONLY public.member_reviews
    ADD CONSTRAINT fk_member_reviews_member FOREIGN KEY (member_id) REFERENCES public.youth_union_members(id) ON DELETE CASCADE;


--
-- Name: member_roles fk_member_roles_member; Type: FK CONSTRAINT; Schema: public; Owner: admin
--

ALTER TABLE ONLY public.member_roles
    ADD CONSTRAINT fk_member_roles_member FOREIGN KEY (member_id) REFERENCES public.youth_union_members(id) ON DELETE CASCADE;


--
-- Name: member_roles fk_member_roles_role; Type: FK CONSTRAINT; Schema: public; Owner: admin
--

ALTER TABLE ONLY public.member_roles
    ADD CONSTRAINT fk_member_roles_role FOREIGN KEY (role_id) REFERENCES public.roles(id) ON DELETE CASCADE;


--
-- Name: member_tokens fk_member_tokens_member; Type: FK CONSTRAINT; Schema: public; Owner: admin
--

ALTER TABLE ONLY public.member_tokens
    ADD CONSTRAINT fk_member_tokens_member FOREIGN KEY (member_id) REFERENCES public.youth_union_members(id) ON DELETE CASCADE;


--
-- Name: role_permissions fk_role_permissions_permission; Type: FK CONSTRAINT; Schema: public; Owner: admin
--

ALTER TABLE ONLY public.role_permissions
    ADD CONSTRAINT fk_role_permissions_permission FOREIGN KEY (permission_id) REFERENCES public.permissions(id) ON DELETE CASCADE;


--
-- Name: role_permissions fk_role_permissions_role; Type: FK CONSTRAINT; Schema: public; Owner: admin
--

ALTER TABLE ONLY public.role_permissions
    ADD CONSTRAINT fk_role_permissions_role FOREIGN KEY (role_id) REFERENCES public.roles(id) ON DELETE CASCADE;


--
-- Name: youth_union_branches fk_yub_president; Type: FK CONSTRAINT; Schema: public; Owner: admin
--

ALTER TABLE ONLY public.youth_union_branches
    ADD CONSTRAINT fk_yub_president FOREIGN KEY (president_id) REFERENCES public.youth_union_members(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: youth_union_branches fk_yub_secretary; Type: FK CONSTRAINT; Schema: public; Owner: admin
--

ALTER TABLE ONLY public.youth_union_branches
    ADD CONSTRAINT fk_yub_secretary FOREIGN KEY (secretary_id) REFERENCES public.youth_union_members(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: youth_union_branches fk_yub_vice_secretary; Type: FK CONSTRAINT; Schema: public; Owner: admin
--

ALTER TABLE ONLY public.youth_union_branches
    ADD CONSTRAINT fk_yub_vice_secretary FOREIGN KEY (vice_secretary_id) REFERENCES public.youth_union_members(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: youth_union_branches youth_union_branches_cohort_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: admin
--

ALTER TABLE ONLY public.youth_union_branches
    ADD CONSTRAINT youth_union_branches_cohort_id_fkey FOREIGN KEY (cohort_id) REFERENCES public.cohorts(id);


--
-- Name: youth_union_member_activity_map youth_union_member_activity_map_activity_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: admin
--

ALTER TABLE ONLY public.youth_union_member_activity_map
    ADD CONSTRAINT youth_union_member_activity_map_activity_id_fkey FOREIGN KEY (activity_id) REFERENCES public.activities(id) ON DELETE CASCADE;


--
-- Name: youth_union_member_activity_map youth_union_member_activity_map_member_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: admin
--

ALTER TABLE ONLY public.youth_union_member_activity_map
    ADD CONSTRAINT youth_union_member_activity_map_member_id_fkey FOREIGN KEY (member_id) REFERENCES public.youth_union_members(id) ON DELETE CASCADE;


--
-- Name: youth_union_member_branch_history youth_union_member_branch_history_branch_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: admin
--

ALTER TABLE ONLY public.youth_union_member_branch_history
    ADD CONSTRAINT youth_union_member_branch_history_branch_id_fkey FOREIGN KEY (branch_id) REFERENCES public.youth_union_branches(id);


--
-- Name: youth_union_member_branch_history youth_union_member_branch_history_member_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: admin
--

ALTER TABLE ONLY public.youth_union_member_branch_history
    ADD CONSTRAINT youth_union_member_branch_history_member_id_fkey FOREIGN KEY (member_id) REFERENCES public.youth_union_members(id);


--
-- PostgreSQL database dump complete
--

\unrestrict U2IhQeMwHgYubVznWetQdMxFrwX5hAfehdc1ul1tVpgElflSAlGcLmlHjBCncUY

