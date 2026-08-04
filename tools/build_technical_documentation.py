from __future__ import annotations

import os
from pathlib import Path
from datetime import date

from PIL import Image, ImageDraw, ImageFont
from docx import Document
from docx.enum.section import WD_SECTION
from docx.enum.text import WD_ALIGN_PARAGRAPH, WD_BREAK
from docx.enum.table import WD_TABLE_ALIGNMENT, WD_CELL_VERTICAL_ALIGNMENT
from docx.shared import Inches, Pt, RGBColor
from docx.oxml import OxmlElement
from docx.oxml.ns import qn


ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "documentation"
ASSETS = OUT / "assets"
DOCX = OUT / "SnipStack_Technical_Documentation.docx"

NAVY = "12233F"
BLUE = "315EFB"
CYAN = "27B3D1"
INK = "172033"
MUTED = "637083"
LIGHT = "F3F6FA"
BORDER = "D8E0EA"
WHITE = "FFFFFF"
GREEN = "16856B"
AMBER = "A66B00"
RED = "B33A3A"


def rgb(hex_value: str) -> RGBColor:
    return RGBColor.from_string(hex_value)


def font(size: int, bold: bool = False):
    candidates = [
        "C:/Windows/Fonts/arialbd.ttf" if bold else "C:/Windows/Fonts/arial.ttf",
        "C:/Windows/Fonts/calibrib.ttf" if bold else "C:/Windows/Fonts/calibri.ttf",
    ]
    for p in candidates:
        if Path(p).exists():
            return ImageFont.truetype(p, size=size)
    return ImageFont.load_default()


def rounded_box(draw, xy, fill, outline=BORDER, radius=18, width=2):
    draw.rounded_rectangle(xy, radius=radius, fill="#" + fill, outline="#" + outline, width=width)


def arrow(draw, start, end, color=MUTED, width=4):
    draw.line([start, end], fill="#" + color, width=width)
    x2, y2 = end
    x1, y1 = start
    import math
    ang = math.atan2(y2-y1, x2-x1)
    pts = []
    for offset in (2.55, -2.55):
        pts.append((x2 + 14*math.cos(ang+offset), y2 + 14*math.sin(ang+offset)))
    draw.polygon([end, pts[0], pts[1]], fill="#" + color)


def centered(draw, xy, text, fnt, fill=INK):
    x1, y1, x2, y2 = xy
    box = draw.multiline_textbbox((0, 0), text, font=fnt, align="center", spacing=5)
    w, h = box[2]-box[0], box[3]-box[1]
    draw.multiline_text(((x1+x2-w)/2, (y1+y2-h)/2), text, font=fnt, fill="#"+fill, align="center", spacing=5)


def make_architecture(path: Path):
    im = Image.new("RGB", (1500, 850), "#FFFFFF")
    d = ImageDraw.Draw(im)
    title = font(34, True); label = font(25, True); body = font(21)
    d.text((55, 35), "Runtime architecture and request path", font=title, fill="#"+NAVY)
    boxes = [
        ((70, 150, 370, 340), "Browser client\nReact + Vite\nReact Query / Zustand", BLUE),
        ((455, 150, 755, 340), "HTTP edge\nVite proxy (dev)\nNginx (production)", CYAN),
        ((840, 150, 1140, 340), "FastAPI service\nRouters / dependencies\nRepositories", GREEN),
        ((1185, 150, 1435, 340), "PostgreSQL\nSQLAlchemy ORM\nUUID entities", AMBER),
    ]
    for xy, text, color in boxes:
        rounded_box(d, xy, LIGHT, color, width=4); centered(d, xy, text, label, INK)
    for a, b in [((370,245),(455,245)),((755,245),(840,245)),((1140,245),(1185,245))]: arrow(d,a,b)
    d.text((85, 400), "Cross-cutting controls", font=label, fill="#"+NAVY)
    controls = [
        ((70, 470, 370, 650), "Bearer JWT\nAxios interceptor\nHTTPBearer dependency"),
        ((455, 470, 755, 650), "CORS policy\nJSON transport\nStreaming exports"),
        ((840, 470, 1140, 650), "Pydantic validation\nOwner scoping\nActivity recording"),
        ((1185, 470, 1435, 650), "bcrypt hashes\nVersion rows\nJoin tables"),
    ]
    for xy, text in controls:
        rounded_box(d, xy, "FFFFFF", BORDER, width=3); centered(d, xy, text, body, MUTED)
    d.text((70, 735), "Primary flow: UI event -> API client -> /api/v1 route -> authenticated dependency -> repository/ORM -> PostgreSQL", font=body, fill="#"+MUTED)
    im.save(path)


def make_erd(path: Path):
    im = Image.new("RGB", (1500, 1050), "#FFFFFF")
    d = ImageDraw.Draw(im); title=font(34,True); head=font(23,True); body=font(18)
    d.text((55, 35), "Logical data model", font=title, fill="#"+NAVY)
    entities = {
        "users": ((585,110,915,300), ["id UUID PK", "username / email UNIQUE", "hashed_password", "theme, is_active"]),
        "folders": ((75,395,405,625), ["id UUID PK", "owner_id FK", "parent_id FK (self)", "name, color, is_pinned"]),
        "snippets": ((585,395,915,690), ["id UUID PK", "owner_id / folder_id FK", "title, content, language", "favorite / pinned / archived", "public, view_count, copy_count"]),
        "tags": ((1095,395,1425,600), ["id UUID PK", "owner_id FK", "name, color"]),
        "snippet_versions": ((310,790,680,1015), ["id UUID PK", "snippet_id FK", "version_number", "content snapshot, change_note"]),
        "recent_activity": ((820,790,1190,1015), ["id UUID PK", "user_id / snippet_id FK", "action", "created_at"]),
        "collections": ((1095,110,1425,315), ["id UUID PK", "owner_id FK", "name, description", "icon, color, is_pinned"]),
    }
    for name,(xy,fields) in entities.items():
        rounded_box(d,xy,LIGHT,BLUE if name=="snippets" else BORDER,width=4 if name=="snippets" else 2)
        x1,y1,x2,y2=xy; d.text((x1+18,y1+14),name,font=head,fill="#"+NAVY)
        d.line((x1+15,y1+52,x2-15,y1+52),fill="#"+BORDER,width=2)
        d.multiline_text((x1+18,y1+66),"\n".join(fields),font=body,fill="#"+INK,spacing=7)
    # Relationship connectors are intentionally routed outside boxes.
    arrow(d,(750,300),(750,395),MUTED)
    arrow(d,(585,205),(405,500),MUTED)
    arrow(d,(915,205),(1095,490),MUTED)
    arrow(d,(915,205),(1095,210),MUTED)
    arrow(d,(680,870),(700,690),MUTED)
    arrow(d,(935,790),(825,690),MUTED)
    d.text((65,690),"Many-to-many: snippets <-> tags via snippet_tags",font=body,fill="#"+MUTED)
    d.text((1040,650),"Many-to-many: collections <-> snippets\nvia collection_snippets",font=body,fill="#"+MUTED,spacing=5)
    im.save(path)


def make_auth_sequence(path: Path):
    im=Image.new("RGB",(1500,920),"#FFFFFF"); d=ImageDraw.Draw(im)
    title=font(34,True); head=font(23,True); body=font(19)
    d.text((55,35),"Authentication and protected-request sequence",font=title,fill="#"+NAVY)
    actors=[(150,"React UI"),(510,"Axios client"),(870,"FastAPI"),(1230,"PostgreSQL")]
    for x,name in actors:
        rounded_box(d,(x-120,100,x+120,170),LIGHT,BORDER,12,2); centered(d,(x-120,100,x+120,170),name,head,NAVY)
        d.line((x,170,x,850),fill="#"+BORDER,width=2)
    events=[
        (210,150,510,"1. POST /auth/login\nemail + password"),
        (300,510,870,"2. JSON request"),
        (390,870,1230,"3. Lookup user by email"),
        (480,1230,870,"4. User + password hash"),
        (570,870,510,"5. Signed JWT (sub, exp)"),
        (660,150,510,"6. Later protected request"),
        (750,510,870,"7. Authorization: Bearer JWT"),
        (825,870,1230,"8. Decode token; load active user"),
    ]
    for y,x1,x2,label in events:
        arrow(d,(x1,y),(x2,y),BLUE if x2>x1 else GREEN,3)
        d.multiline_text((min(x1,x2)+20,y-50),label,font=body,fill="#"+INK,spacing=3)
    im.save(path)


def make_snippet_flow(path: Path):
    im=Image.new("RGB",(1500,820),"#FFFFFF"); d=ImageDraw.Draw(im)
    title=font(34,True); head=font(22,True); body=font(18)
    d.text((55,35),"Snippet create/update lifecycle",font=title,fill="#"+NAVY)
    nodes=[
        ((60,160,320,300),"Validate request\nSnippetCreate / Update"),
        ((390,160,650,300),"Enforce owner scope\nResolve owned tags"),
        ((720,160,980,300),"Write snippet\nFlush for UUID"),
        ((1050,160,1310,300),"Create version\nInitial / content change"),
        ((1050,450,1310,590),"Commit + refresh\nReturn response"),
        ((720,450,980,590),"Record activity\ncreated / edited"),
        ((390,450,650,590),"Invalidate UI caches\nsnippets + dashboard"),
        ((60,450,320,590),"Render updated UI\nMonaco / cards / stats"),
    ]
    for i,(xy,text) in enumerate(nodes):
        rounded_box(d,xy,LIGHT,BLUE if i in (2,3) else BORDER,16,3); centered(d,xy,text,head if i<4 else body,INK)
    con=[((320,230),(390,230)),((650,230),(720,230)),((980,230),(1050,230)),((1180,300),(1180,450)),((1050,520),(980,520)),((720,520),(650,520)),((390,520),(320,520))]
    for a,b in con: arrow(d,a,b,MUTED,4)
    d.text((60,690),"Version behavior: every create gets version 1; updates create a new version only when content changes.",font=body,fill="#"+MUTED)
    im.save(path)


def set_cell_shading(cell, fill):
    tcPr=cell._tc.get_or_add_tcPr(); shd=tcPr.find(qn("w:shd"))
    if shd is None: shd=OxmlElement("w:shd"); tcPr.append(shd)
    shd.set(qn("w:fill"),fill)


def set_cell_margins(cell, top=100, start=120, bottom=100, end=120):
    tc=cell._tc; tcPr=tc.get_or_add_tcPr(); tcMar=tcPr.first_child_found_in("w:tcMar")
    if tcMar is None: tcMar=OxmlElement("w:tcMar"); tcPr.append(tcMar)
    for m,v in (("top",top),("start",start),("bottom",bottom),("end",end)):
        node=tcMar.find(qn("w:"+m))
        if node is None: node=OxmlElement("w:"+m); tcMar.append(node)
        node.set(qn("w:w"),str(v)); node.set(qn("w:type"),"dxa")


def set_repeat_table_header(row):
    trPr=row._tr.get_or_add_trPr(); tblHeader=OxmlElement("w:tblHeader"); tblHeader.set(qn("w:val"),"true"); trPr.append(tblHeader)


def set_run(run, size=10.5, bold=False, color=INK, name="Arial", italic=False):
    run.font.name=name; run._element.get_or_add_rPr().rFonts.set(qn("w:ascii"),name); run._element.rPr.rFonts.set(qn("w:hAnsi"),name)
    run.font.size=Pt(size); run.bold=bold; run.italic=italic; run.font.color.rgb=rgb(color)


def add_para(doc, text="", size=10.5, bold=False, color=INK, before=0, after=6, align=None, italic=False, keep=False):
    p=doc.add_paragraph(); p.paragraph_format.space_before=Pt(before); p.paragraph_format.space_after=Pt(after); p.paragraph_format.line_spacing=1.12
    if align is not None: p.alignment=align
    if keep: p.paragraph_format.keep_with_next=True
    r=p.add_run(text); set_run(r,size,bold,color,italic=italic); return p


def add_bullet(doc, text, level=0):
    p=doc.add_paragraph(style="List Bullet" if level==0 else "List Bullet 2"); p.paragraph_format.space_after=Pt(3); p.paragraph_format.line_spacing=1.1
    set_run(p.add_run(text),10.2); return p


def add_number(doc, text):
    p=doc.add_paragraph(style="List Number"); p.paragraph_format.space_after=Pt(3); set_run(p.add_run(text),10.2); return p


def heading(doc, text, level=1):
    p=doc.add_paragraph(style=f"Heading {level}"); p.paragraph_format.keep_with_next=True
    p.paragraph_format.space_before=Pt({1:15,2:11,3:8}[level]); p.paragraph_format.space_after=Pt({1:7,2:5,3:3}[level])
    return p.add_run(text)


def add_table(doc, headers, rows, widths=None, font_size=8.4):
    table=doc.add_table(rows=1,cols=len(headers)); table.alignment=WD_TABLE_ALIGNMENT.CENTER; table.autofit=False
    set_repeat_table_header(table.rows[0])
    for i,h in enumerate(headers):
        c=table.rows[0].cells[i]; set_cell_shading(c,NAVY); set_cell_margins(c); c.vertical_alignment=WD_CELL_VERTICAL_ALIGNMENT.CENTER
        p=c.paragraphs[0]; p.paragraph_format.space_after=Pt(0); set_run(p.add_run(str(h)),font_size,True,WHITE)
    for ridx,row in enumerate(rows):
        cells=table.add_row().cells
        for i,val in enumerate(row):
            c=cells[i]; set_cell_margins(c); c.vertical_alignment=WD_CELL_VERTICAL_ALIGNMENT.CENTER
            if ridx%2: set_cell_shading(c,"F8FAFC")
            p=c.paragraphs[0]; p.paragraph_format.space_after=Pt(0); p.paragraph_format.line_spacing=1.05; set_run(p.add_run(str(val)),font_size,False,INK)
    if widths:
        for row in table.rows:
            for i,w in enumerate(widths): row.cells[i].width=Inches(w)
    doc.add_paragraph().paragraph_format.space_after=Pt(2)
    return table


def add_callout(doc, label, text, color=BLUE):
    t=doc.add_table(rows=1,cols=1); t.alignment=WD_TABLE_ALIGNMENT.CENTER; t.autofit=False; c=t.cell(0,0); c.width=Inches(6.35)
    set_cell_shading(c,LIGHT); set_cell_margins(c,140,180,140,180)
    p=c.paragraphs[0]; p.paragraph_format.space_after=Pt(0)
    set_run(p.add_run(label+"  "),9.5,True,color); set_run(p.add_run(text),9.5,False,INK)
    doc.add_paragraph().paragraph_format.space_after=Pt(1)


def add_figure(doc, path, caption):
    p=doc.add_paragraph(); p.alignment=WD_ALIGN_PARAGRAPH.CENTER; p.paragraph_format.keep_with_next=True
    p.add_run().add_picture(str(path),width=Inches(6.35))
    cp=add_para(doc,caption,8.5,False,MUTED,after=8,align=WD_ALIGN_PARAGRAPH.CENTER,italic=True)
    cp.paragraph_format.keep_with_next=False


def page_break(doc):
    doc.add_page_break()


def build():
    OUT.mkdir(exist_ok=True); ASSETS.mkdir(exist_ok=True)
    arch=ASSETS/"architecture.png"; erd=ASSETS/"data_model.png"; auth=ASSETS/"auth_sequence.png"; flow=ASSETS/"snippet_lifecycle.png"
    make_architecture(arch); make_erd(erd); make_auth_sequence(auth); make_snippet_flow(flow)

    doc=Document(); sec=doc.sections[0]
    sec.top_margin=Inches(.78); sec.bottom_margin=Inches(.72); sec.left_margin=Inches(.88); sec.right_margin=Inches(.88); sec.header_distance=Inches(.35); sec.footer_distance=Inches(.35)
    styles=doc.styles
    normal=styles["Normal"]; normal.font.name="Arial"; normal._element.rPr.rFonts.set(qn("w:ascii"),"Arial"); normal._element.rPr.rFonts.set(qn("w:hAnsi"),"Arial"); normal.font.size=Pt(10.5); normal.font.color.rgb=rgb(INK)
    for lvl,size,col in [(1,18,NAVY),(2,13.5,BLUE),(3,11.5,NAVY)]:
        s=styles[f"Heading {lvl}"]; s.font.name="Arial"; s._element.rPr.rFonts.set(qn("w:ascii"),"Arial"); s._element.rPr.rFonts.set(qn("w:hAnsi"),"Arial"); s.font.size=Pt(size); s.font.bold=True; s.font.color.rgb=rgb(col)
    for name in ("List Bullet","List Bullet 2","List Number"):
        styles[name].font.name="Arial"; styles[name].font.size=Pt(10.2)

    # Header/footer
    hp=sec.header.paragraphs[0]; hp.alignment=WD_ALIGN_PARAGRAPH.LEFT
    set_run(hp.add_run("SNIPSTACK  /  TECHNICAL DOCUMENTATION"),8.3,True,MUTED)
    fp=sec.footer.paragraphs[0]; fp.alignment=WD_ALIGN_PARAGRAPH.RIGHT
    set_run(fp.add_run("Source-audited  |  01 July 2026"),8.2,False,MUTED)

    # Cover
    add_para(doc,"SYSTEM TECHNICAL DOCUMENTATION",10,True,BLUE,before=52,after=18,align=WD_ALIGN_PARAGRAPH.CENTER)
    add_para(doc,"SnipStack",34,True,NAVY,after=6,align=WD_ALIGN_PARAGRAPH.CENTER)
    add_para(doc,"Personal Code Snippet Library",17,False,MUTED,after=24,align=WD_ALIGN_PARAGRAPH.CENTER)
    add_para(doc,"As-built architecture, modules, data model, API, security, deployment, and operations",12,False,INK,after=45,align=WD_ALIGN_PARAGRAPH.CENTER)
    add_callout(doc,"DOCUMENT BASIS", "Generated from the repository source at D:\\projects\\p9_persoanl_snippet_library. Statements marked as observations describe the current implementation, not a future-state design.")
    add_para(doc,"Version 1.0",11,True,NAVY,before=55,after=5,align=WD_ALIGN_PARAGRAPH.CENTER)
    add_para(doc,"Prepared 01 July 2026",10,False,MUTED,after=4,align=WD_ALIGN_PARAGRAPH.CENTER)
    add_para(doc,"Classification: Internal technical reference",9.5,False,MUTED,after=0,align=WD_ALIGN_PARAGRAPH.CENTER)
    page_break(doc)

    heading(doc,"Document control and scope",1)
    add_table(doc,["Item","Value"],[
        ("System","SnipStack personal code snippet library"),("Code baseline","Current workspace contents on 01 July 2026"),("Architecture","React/Vite SPA, FastAPI API, PostgreSQL persistence"),("Audience","Developers, maintainers, reviewers, deployers"),("Coverage","Modules, interfaces, data, runtime flows, deployment, security, operations, risks"),("Exclusions","Cloud account configuration, live database contents, external penetration testing")],[1.35,5.0],9)
    heading(doc,"How to read this document",2)
    add_bullet(doc,"Sections 1-4 explain the system context, component boundaries, runtime topology, and source modules.")
    add_bullet(doc,"Sections 5-8 specify the data model, HTTP interface, state flows, and security behavior.")
    add_bullet(doc,"Sections 9-12 cover build/deployment, operational procedures, quality status, and known technical gaps.")
    heading(doc,"Contents",2)
    for item in ["1. System overview","2. Architecture and runtime topology","3. Backend modules","4. Frontend modules","5. Data model","6. HTTP API reference","7. Core sequences and lifecycle","8. Security model","9. Configuration and deployment","10. Operations and troubleshooting","11. Verification and test strategy","12. As-built gaps and recommendations","Appendices: file map, dependencies, glossary"]:
        add_bullet(doc,item)
    page_break(doc)

    heading(doc,"1. System overview",1)
    add_para(doc,"SnipStack is a multi-user web application for creating, editing, organizing, searching, versioning, and exporting source-code snippets. The client is a React single-page application. A FastAPI service exposes versioned JSON and streaming-download endpoints. PostgreSQL stores users, snippets, organizational metadata, versions, collections, and activity records.")
    heading(doc,"1.1 Implemented capabilities",2)
    for x in ["Email/password registration and login with bearer JWT authentication.","Snippet CRUD with language metadata, folder assignment, tags, favorite/pin/archive/public flags, view/copy counters, duplication, and immutable content snapshots.","Folder hierarchy, tag management, and backend collection management.","Owner-scoped substring search over title, description, and content.","Dashboard counts, language distribution, and recent/pinned/favorite sets.","JSON, Markdown, and ZIP exports of non-archived snippets.","React Query server-state caching, Zustand persisted auth/UI state, Monaco editing, command-palette search, and responsive layout."]:
        add_bullet(doc,x)
    heading(doc,"1.2 Technology baseline",2)
    add_table(doc,["Layer","Primary technologies","Role"],[
        ("Web client","React 18, TypeScript 5.4, Vite 5, Tailwind CSS","Routing, rendering, interaction, local UI state"),("Data fetching","Axios, TanStack React Query 5","HTTP transport, cache, mutations, invalidation"),("Editing/UI","Monaco Editor, Radix primitives, Framer Motion, Lucide","Code editor and interaction components"),("API","Python 3.12, FastAPI 0.111, Pydantic 2.7","Validation, routing, OpenAPI, dependency injection"),("Persistence","PostgreSQL 16, SQLAlchemy 2.0","Relational storage and ORM"),("Security","python-jose, bcrypt","JWT signing/validation and password hashing"),("Packaging","Docker, Nginx, Docker Compose, Railway config","Local and hosted runtime packaging")],[1.0,2.35,3.0],8.5)
    add_callout(doc,"KEY BOUNDARY", "All business data queries are intended to be scoped by the authenticated user's UUID. Public-sharing behavior is represented by an is_public flag but no unauthenticated public-read route is implemented.")
    page_break(doc)

    heading(doc,"2. Architecture and runtime topology",1)
    add_figure(doc,arch,"Figure 1. Logical runtime components and the primary request path.")
    heading(doc,"2.1 Component responsibilities",2)
    add_table(doc,["Component","Responsibility","Interface"],[
        ("React SPA","Navigation, forms, Monaco editor, filters, optimistic-feeling UI updates","Browser routes and /api/v1 calls"),("Vite/Nginx edge","SPA delivery and /api forwarding","HTTP 5173 in development; HTTP 80 in image"),("FastAPI","Validation, authentication dependency, route orchestration, response serialization","REST-style JSON and streaming downloads"),("Repositories","Reusable persistence operations for snippets, users, folders, and tags","SQLAlchemy Session"),("PostgreSQL","Durable relational records, relationships, counters, and snapshots","PostgreSQL protocol")],[1.25,3.2,1.9],8.4)
    heading(doc,"2.2 Deployment topology",2)
    add_para(doc,"Docker Compose provisions three services: postgres:16-alpine on port 5432, the FastAPI backend on port 8000, and a Node 20 Vite development server on port 5173. The backend waits for the database health check. The frontend proxies /api to the backend service through VITE_PROXY_TARGET.")
    add_para(doc,"The production frontend Dockerfile performs a TypeScript/Vite build and serves dist through Nginx. Nginx falls back to index.html for client-side routing and proxies /api to backend:8000. The Railway file builds backend/Dockerfile, starts Uvicorn with $PORT, and checks /health.")
    add_callout(doc,"DEPLOYMENT ASSUMPTION", "The supplied Nginx upstream name 'backend' works in a shared container network such as Compose. A separately deployed frontend needs its proxy target adapted to the hosted backend address.",AMBER)
    page_break(doc)

    heading(doc,"3. Backend modules",1)
    add_table(doc,["Module","Primary responsibility","Notable behavior"],[
        ("app.main","Application construction","Creates tables at startup, configures CORS, mounts nine routers, exposes /health"),("app.config","Environment settings","DATABASE_URL, SECRET_KEY, ALGORITHM, expiry, CORS origins"),("app.database","Engine and session lifecycle","pool_pre_ping; generator closes every request session"),("app.middleware.auth","Protected-route dependency","Decodes bearer JWT and loads an active user"),("app.utils.jwt","Token codec","HS256 by default; sub identifies user; exp enforces expiry"),("app.utils.password","Credential hashing","bcrypt; UTF-8 password input truncated to 72 bytes"),("app.models","SQLAlchemy entity definitions","UUID keys, relationships, association tables, cascades"),("app.schemas","Pydantic request/response contracts","Create/update/response models and pagination envelope"),("app.repositories","Data access services","Owner-scoped queries and write workflows"),("app.routers","HTTP orchestration","Auth, users, snippets, folders, tags, collections, search, dashboard, export")],[1.35,2.05,2.95],8.2)
    heading(doc,"3.1 Router modules",2)
    for title,text in [
        ("auth.py","Registers users after email/username uniqueness checks, authenticates credentials, issues bearer tokens, and returns the current user."),("snippets.py","Coordinates filters, pagination, CRUD, duplication, copy/view counters, version retrieval, and RecentActivity creation."),("folders.py / tags.py","Expose owner-scoped list/create/read-or-update/delete operations through repository classes."),("collections.py","Uses direct ORM queries to list/create/update/delete collections and validates associated snippet ownership at creation."),("search.py","Delegates owner-scoped substring search and returns the same paginated envelope as snippet listing."),("dashboard.py","Aggregates counts and language statistics, then selects up to six recent, pinned, and favorite snippets."),("export.py","Streams JSON, Markdown, or ZIP content for non-archived snippets."),("users.py","Reads and updates the authenticated profile; overlaps with GET /auth/me for current-user retrieval.")]:
        heading(doc,title,3); add_para(doc,text,10,False,INK,after=4)
    heading(doc,"3.2 Repository behavior",2)
    add_bullet(doc,"SnippetRepository centralizes filtering, search, creation, content-aware versioning, deletion, counters, duplication, and language statistics.")
    add_bullet(doc,"UserRepository owns uniqueness lookups, password hashing during create, and profile updates.")
    add_bullet(doc,"FolderRepository and TagRepository provide scoped CRUD and derived snippet counts.")
    add_callout(doc,"TRANSACTION NOTE", "Some route workflows call repository methods that commit internally and then add activity records in a second commit. This means the primary mutation and its audit activity are not one atomic transaction.",AMBER)
    page_break(doc)

    heading(doc,"4. Frontend modules",1)
    add_table(doc,["Area","Files / modules","Responsibility"],[
        ("Bootstrap","main.tsx, App.tsx","React root, QueryClient, browser router, toast provider, protected layout"),("Pages","Dashboard, Snippets, Detail, New, Folders, Tags, Export, Settings, Login, Register","Feature-level screens and query/mutation composition"),("API","api/client.ts plus feature clients","Base /api/v1 client, bearer injection, 401 logout, typed calls"),("State","authStore.ts, uiStore.ts","Persisted token; theme, sidebar, command palette, active filters, search query"),("Layout","AppLayout.tsx, Sidebar.tsx","Protected shell, navigation, folder/tag shortcuts, palette mounting"),("Snippet UI","SnippetForm.tsx, SnippetCard.tsx","Monaco editing, metadata assignment, mutations, card actions"),("Search","CommandPalette.tsx","Debounced server search and keyboard-driven navigation"),("UI primitives","button, input, select, dialog, badge, toast","Reusable Radix/Tailwind interaction building blocks"),("Types/utilities","types/index.ts, utils/*","Domain interfaces, languages/colors, class merge, formatting")],[1.1,2.35,2.9],8.2)
    heading(doc,"4.1 Client route map",2)
    add_table(doc,["Browser route","Protection","Screen"],[
        ("/login","Public","Credential login"),("/register","Public","Account creation"),("/","Authenticated","Dashboard"),("/snippets","Authenticated","Snippet list and filtering"),("/snippets/new","Authenticated","New snippet editor"),("/snippets/:id","Authenticated","View/edit/history/actions"),("/folders","Authenticated","Folder management"),("/tags","Authenticated","Tag management"),("/export","Authenticated","Download formats"),("/settings","Authenticated","User/UI settings"),("Other","Authenticated","Redirect to dashboard")],[1.7,1.25,3.4],8.6)
    heading(doc,"4.2 State and cache behavior",2)
    add_bullet(doc,"The auth store persists only the JWT under local-storage key snipstack-auth; user profile data is refreshed from /auth/me.")
    add_bullet(doc,"The UI store persists theme and sidebar openness under snipstack-ui. Active folder/tag and search are in-memory.")
    add_bullet(doc,"React Query keys include me, dashboard, snippets, snippet/{id}, versions/{id}, folders, tags, and search/{query}.")
    add_bullet(doc,"Snippet mutations invalidate snippets and dashboard; folder/tag mutations invalidate their feature keys.")
    add_callout(doc,"TYPE CONSISTENCY", "The shared Theme type lists dark, light, dracula, and nord, while uiStore accepts only dark and light. Current runtime UI behavior therefore supports two themes.",AMBER)
    page_break(doc)

    heading(doc,"5. Data model",1)
    add_figure(doc,erd,"Figure 2. Logical entity relationships derived from SQLAlchemy model definitions.")
    heading(doc,"5.1 Entity semantics",2)
    add_table(doc,["Entity","Purpose","Lifecycle / constraints"],[
        ("User","Account, credentials, profile, preference owner","Unique indexed username/email; cascades owned records"),("Snippet","Primary knowledge item","Belongs to user; optional folder; many tags; counters and state flags"),("SnippetVersion","Content snapshot history","Cascade-deleted with snippet; numbered by count + 1"),("Folder","Hierarchical organization","Self-referencing parent; owns many snippets"),("Tag","Cross-cutting classification","Many-to-many with snippets through snippet_tags"),("Collection","Curated snippet grouping","Many-to-many through collection_snippets"),("RecentActivity","Lightweight audit/activity feed","Optional snippet reference; action string such as created/viewed/edited/copied")],[1.15,2.55,2.75],8.25)
    heading(doc,"5.2 Integrity observations",2)
    add_bullet(doc,"Association tables use composite primary keys, preventing duplicate snippet-tag and collection-snippet pairs.")
    add_bullet(doc,"User deletion cascades through ORM relationships; snippet deletion cascades versions and activity rows through configured relationships.")
    add_bullet(doc,"No explicit database indexes are declared for snippet search fields, owner/filter combinations, version numbering, or activity timelines.")
    add_bullet(doc,"A PostgreSQL TSVECTOR type is imported but no search vector column, trigger, or GIN index is defined.")
    add_bullet(doc,"updated_at is nullable on several models because it has onupdate without a server default.")
    page_break(doc)

    heading(doc,"6. HTTP API reference",1)
    add_para(doc,"The FastAPI base path is /api/v1. Every endpoint below requires a bearer token except registration and login. /health is outside the versioned prefix and is unauthenticated.")
    endpoints=[
        ("POST","/auth/register","No","RegisterRequest","201 Token"),("POST","/auth/login","No","LoginRequest","Token"),("GET","/auth/me","Yes","-","UserResponse"),("GET","/users/me","Yes","-","UserResponse"),("PATCH","/users/me","Yes","UserUpdate","UserResponse"),
        ("GET","/snippets","Yes","Query filters + pagination","SnippetListResponse"),("POST","/snippets","Yes","SnippetCreate","201 SnippetResponse"),("GET","/snippets/{id}","Yes","-","SnippetResponse"),("PATCH","/snippets/{id}","Yes","SnippetUpdate","SnippetResponse"),("DELETE","/snippets/{id}","Yes","-","204"),("POST","/snippets/{id}/duplicate","Yes","DuplicateSnippetRequest","201 SnippetResponse"),("POST","/snippets/{id}/copy","Yes","-","SnippetResponse"),("GET","/snippets/{id}/versions","Yes","-","SnippetVersionResponse[]"),
        ("GET","/folders","Yes","-","FolderResponse[]"),("POST","/folders","Yes","FolderCreate","201 FolderResponse"),("GET","/folders/{id}","Yes","-","FolderResponse"),("PATCH","/folders/{id}","Yes","FolderUpdate","FolderResponse"),("DELETE","/folders/{id}","Yes","-","204"),
        ("GET","/tags","Yes","-","TagResponse[]"),("POST","/tags","Yes","TagCreate","201 TagResponse"),("PATCH","/tags/{id}","Yes","TagUpdate","TagResponse"),("DELETE","/tags/{id}","Yes","-","204"),
        ("GET","/collections","Yes","-","CollectionResponse[]"),("POST","/collections","Yes","CollectionCreate","201 CollectionResponse"),("PATCH","/collections/{id}","Yes","CollectionUpdate","CollectionResponse"),("DELETE","/collections/{id}","Yes","-","204"),
        ("GET","/search","Yes","q, page, page_size","SnippetListResponse"),("GET","/dashboard","Yes","-","DashboardResponse"),("GET","/export/json","Yes","-","JSON download"),("GET","/export/markdown","Yes","-","Markdown download"),("GET","/export/zip","Yes","-","ZIP download"),("GET","/health","No","-","Health JSON"),
    ]
    add_table(doc,["Method","Path","Auth","Input","Output"],endpoints,[.55,2.15,.55,1.55,1.55],7.25)
    heading(doc,"6.1 Snippet list query parameters",2)
    add_table(doc,["Parameter","Type / rule","Effect"],[
        ("page","integer >= 1; default 1","Selects page"),("page_size","1..100; default 20","Maximum returned rows"),("language","string","Exact language filter"),("folder_id / tag_id","UUID","Folder or tag membership filter"),("is_favorite / is_pinned","boolean","State filters"),("is_archived","boolean","Defaults to false; true selects archived rows")],[1.5,2.2,2.65],8.5)
    heading(doc,"6.2 Error behavior",2)
    add_bullet(doc,"401: invalid/expired token, malformed token payload, inactive/missing user, or failed login.")
    add_bullet(doc,"404: owner-scoped snippet, folder, tag, or collection not found.")
    add_bullet(doc,"400: duplicate email or username during registration.")
    add_bullet(doc,"422: FastAPI/Pydantic request and query validation errors.")
    page_break(doc)

    heading(doc,"7. Core sequences and lifecycle",1)
    add_figure(doc,auth,"Figure 3. Login, token persistence, and authorization of a later protected request.")
    heading(doc,"7.1 Authentication details",2)
    add_number(doc,"The client posts credentials or registration data to an unauthenticated auth endpoint.")
    add_number(doc,"The backend verifies uniqueness or compares bcrypt hashes, then signs a JWT containing sub and exp.")
    add_number(doc,"The client persists the token. Its Axios request interceptor attaches Authorization: Bearer <token>.")
    add_number(doc,"HTTPBearer extracts credentials; decode_token validates signature/expiry; get_current_user loads an active user.")
    add_number(doc,"Any API 401 triggers logout and browser navigation to /login.")
    page_break(doc)

    heading(doc,"7.2 Snippet lifecycle",2)
    add_figure(doc,flow,"Figure 4. Persistence and client-cache behavior for snippet creation and updates.")
    heading(doc,"7.3 Read, copy, and archive semantics",2)
    add_bullet(doc,"GET /snippets/{id} increments view_count and records a viewed activity before returning the snippet.")
    add_bullet(doc,"POST /snippets/{id}/copy increments copy_count and records a copied activity; it does not copy content to the clipboard itself.")
    add_bullet(doc,"Archive is a boolean update. Normal listing, search, dashboard, and exports exclude archived snippets by default.")
    add_bullet(doc,"Duplicate copies content, language, folder, and tags, assigns a '(copy)' title unless overridden, and creates version 1.")
    add_callout(doc,"VERSION SCOPE", "A version is saved on creation and when content changes. Title-only, description-only, metadata, tag, or folder updates do not create a version snapshot.")
    page_break(doc)

    heading(doc,"8. Security model",1)
    add_table(doc,["Control","Implementation","Assessment / boundary"],[
        ("Password storage","bcrypt hash; helper truncates UTF-8 input to 72 bytes","No plaintext storage; truncation should be documented to users or replaced with pre-hashing strategy"),("Session token","JWT, HS256 default, 7-day default expiry","Stateless; no refresh, revocation list, rotation, issuer, or audience checks"),("Authorization","Every protected query uses current user identity and owner_id","Strong tenant boundary when consistently applied"),("Input validation","Pydantic models and constrained query parameters","Field length constraints are sparse in schemas"),("SQL injection","SQLAlchemy ORM query construction","Search uses parameterized ilike expressions"),("CORS","Configured origin list; credentials enabled","Production origins must be explicit; avoid wildcard"),("Secrets","Environment-backed SECRET_KEY and DATABASE_URL","Repository contains development defaults; production must override"),("Transport","Application code assumes HTTP termination externally","TLS is deployment-platform responsibility"),("Exports","Only authenticated user's non-archived snippets","Downloaded files may contain sensitive source code")],[1.15,2.6,2.65],8.0)
    heading(doc,"8.1 Threat considerations",2)
    for x in ["Stolen local-storage tokens remain usable until expiry because server-side revocation is absent.","No rate limiting or account lockout is present on login/register endpoints.","No CSRF token is required because authentication is sent in an Authorization header rather than a cookie; XSS remains a token-exfiltration risk.","Snippet content is rendered through Monaco/code surfaces; future Markdown/HTML rendering must sanitize untrusted content.","Public visibility is a stored flag only. Adding public routes will require deliberate authorization, enumeration resistance, and content-safety controls.","Database backups and export artifacts should be encrypted and access-controlled because snippets can contain credentials or proprietary code."]:
        add_bullet(doc,x)
    heading(doc,"8.2 Production hardening priorities",2)
    add_number(doc,"Generate a high-entropy SECRET_KEY outside source control and define explicit production CORS origins.")
    add_number(doc,"Add short-lived access tokens plus refresh-token rotation/revocation, or an equivalent server-managed session strategy.")
    add_number(doc,"Introduce rate limiting, audit coverage for authentication events, structured security logging, and alerting.")
    add_number(doc,"Add schema length limits, password policy, secret scanning guidance, and sensitive-snippet warnings.")
    page_break(doc)

    heading(doc,"9. Configuration and deployment",1)
    heading(doc,"9.1 Backend environment",2)
    add_table(doc,["Variable","Default","Operational guidance"],[
        ("DATABASE_URL","postgresql://postgres:password@localhost:5432/snipstack","Required override outside local development"),("SECRET_KEY","Development placeholder","Required: high-entropy secret, rotate under incident procedure"),("ALGORITHM","HS256","Keep allow-list synchronized with token signer"),("ACCESS_TOKEN_EXPIRE_MINUTES","10080","Seven days; reduce for production risk posture"),("CORS_ORIGINS","localhost:5173 and localhost:3000","Provide JSON/list syntax accepted by pydantic-settings")],[2.0,2.15,2.2],8.2)
    heading(doc,"9.2 Local developer workflow",2)
    add_number(doc,"Start PostgreSQL 15+ (Compose uses PostgreSQL 16) and create a snipstack database.")
    add_number(doc,"Install backend requirements in Python 3.12, configure environment values, and run uvicorn app.main:app --reload from backend/.")
    add_number(doc,"Run npm install and npm run dev from frontend/. Vite serves port 5173 and proxies /api to localhost:8000 by default.")
    add_number(doc,"Open /docs for generated OpenAPI documentation and /health for liveness confirmation.")
    heading(doc,"9.3 Build and release checks",2)
    add_table(doc,["Check","Command / evidence","Expected result"],[
        ("Frontend type/build","npm run build","tsc and Vite complete; dist created"),("Backend import","Python import app.main","Application imports with configured database reachable"),("API health","GET /health","200 with status=ok"),("Database schema","Alembic upgrade (recommended future state)","Versioned schema at release revision"),("Container smoke","docker compose up --build","db healthy; API and UI reachable"),("Functional smoke","Register -> create -> search -> edit -> export","Core journey completes without 4xx/5xx")],[1.3,2.4,2.65],8.25)
    add_callout(doc,"CURRENT SCHEMA BOOTSTRAP", "app.main executes Base.metadata.create_all at import/startup. This creates missing tables but is not a safe substitute for versioned production migrations.",AMBER)
    page_break(doc)

    heading(doc,"10. Operations and troubleshooting",1)
    heading(doc,"10.1 Health and observability",2)
    add_para(doc,"The implemented health check is a shallow process endpoint; it does not execute a database query. No structured logging, metrics, tracing, readiness endpoint, or error-monitoring integration is present in the repository.")
    add_table(doc,["Symptom","Likely cause","Diagnostic / response"],[
        ("API fails at startup","PostgreSQL unavailable or invalid DATABASE_URL","Verify connectivity, credentials, DNS/service name, and db health logs"),("UI API calls 502 in Nginx","backend upstream unavailable or wrong network name","Check shared network and proxy_pass target"),("Protected calls redirect to login","Missing/expired/invalid token or inactive user","Inspect 401 response and JWT expiry; confirm SECRET_KEY continuity"),("Search is slow","ILIKE scans over content without supporting index","Inspect query plan and dataset size; implement indexed FTS"),("Counts/history appear inconsistent","Multiple commits or failed activity commit","Inspect snippet row and activity table; move workflow into one transaction"),("Exports show wrong timestamp","JSON exporter uses fixed timestamp","Replace constant with current UTC time"),("Frontend HMR stalls in container","Bind-mount file events not delivered","Vite polling is already enabled; verify mount and interval")],[1.35,2.35,3.0],8.0)
    heading(doc,"10.2 Backup and recovery",2)
    add_bullet(doc,"Back up PostgreSQL using platform snapshots or pg_dump with encrypted, access-controlled storage.")
    add_bullet(doc,"Test restoration into an isolated environment, including association tables and version history.")
    add_bullet(doc,"Treat user-triggered exports as portability artifacts, not full-fidelity database backups: they exclude archived snippets and omit folders, collections, activity, counters, and complete version history.")
    add_bullet(doc,"Preserve the signing secret during routine redeployments if existing tokens should remain valid; rotate deliberately when invalidation is required.")
    heading(doc,"10.3 Routine maintenance",2)
    add_bullet(doc,"Monitor database size growth from snippet_versions and recent_activity; define retention only after product requirements are agreed.")
    add_bullet(doc,"Patch pinned dependencies regularly and rebuild images; test FastAPI/Pydantic/SQLAlchemy upgrades together.")
    add_bullet(doc,"Review CORS origins, stale users, export behavior, and recovery evidence before each production release.")
    page_break(doc)

    heading(doc,"11. Verification and test strategy",1)
    add_callout(doc,"AS-BUILT STATUS", "No automated test files or continuous-integration configuration are present in the audited repository. The matrix below is the recommended minimum verification baseline.",AMBER)
    add_table(doc,["Test layer","Priority coverage","Suggested tools"],[
        ("Unit","JWT expiry/invalid signature, password helper, repository filters/version behavior, filename sanitization","pytest, freezegun, SQLAlchemy test fixtures"),("API integration","Auth errors, owner isolation, pagination, CRUD, versions, exports, duplicate names","pytest + FastAPI TestClient/httpx + disposable PostgreSQL"),("Frontend unit","Stores, interceptors, form validation, cache invalidation","Vitest, React Testing Library, MSW"),("End-to-end","Register/login, create/edit/search/archive/duplicate/export, 401 recovery","Playwright"),("Security","Dependency scan, secret scan, authorization regression, rate-limit behavior","pip-audit, npm audit, gitleaks, targeted tests"),("Performance","Large content search, dashboard aggregates, export memory usage","k6/Locust plus database EXPLAIN ANALYZE"),("Container","Compose startup, health, Nginx proxy, SPA fallback","Container smoke workflow")],[1.0,3.8,1.9],8.1)
    heading(doc,"11.1 Critical acceptance cases",2)
    for x in ["User A cannot read, mutate, tag, group, export, or infer User B's records by UUID.","Updating snippet content creates exactly one new version with the new content; metadata-only update creates none.","Archived snippets are absent from default list, search, dashboard, and all export formats.","Expired/invalid JWT returns 401 and the client clears persisted auth state.","ZIP filenames cannot traverse directories and duplicate titles do not silently overwrite entries.","Dashboard totals and language counts agree with non-archived source rows."]:
        add_bullet(doc,x)
    page_break(doc)

    heading(doc,"12. As-built gaps and recommendations",1)
    gaps=[
        ("P0","Production secrets","Development SECRET_KEY and DB defaults exist","Require environment validation; refuse known placeholder secret outside dev"),
        ("P0","Schema evolution","Alembic is installed but no migration files/config are committed; create_all runs at startup","Add versioned initial migration, migration job, and remove startup DDL in production"),
        ("P1","Automated verification","No test suite or CI workflow","Add backend integration tests, frontend tests, E2E smoke, and build gates"),
        ("P1","Export correctness","JSON exported_at is hard-coded to 2025-01-01","Generate timezone-aware UTC timestamp at request time"),
        ("P1","Search scalability","ILIKE across title/description/content; unused TSVECTOR import","Implement normalized tsvector + GIN index or external search; preserve owner filter"),
        ("P1","Transaction atomicity","Repository commits before route activity insert in some paths","Use unit-of-work transaction with commit at route/service boundary"),
        ("P1","Authentication abuse","No rate limiting, refresh/revocation, or auth-event audit","Add throttling, shorter access lifetime, rotation/revocation, and monitoring"),
        ("P2","ZIP collisions","Same sanitized title/extension can overwrite a prior archive member","Prefix stable UUID or de-duplicate generated filenames"),
        ("P2","API duplication","GET /auth/me and GET /users/me overlap","Choose one canonical profile read path; retain compatibility if needed"),
        ("P2","Frontend coverage","Collections API exists but no page/client module is exposed","Implement collections UX or remove/defer unsupported backend surface"),
        ("P2","Theme contract","Domain Theme exposes four values; store supports two","Align types, settings response, CSS themes, and persisted state"),
        ("P2","Observability","Health is shallow; no metrics/tracing/structured logs","Add readiness with DB probe, correlation IDs, structured logs, metrics, alerts"),
        ("P3","Model constraints","Sparse schema length rules and supporting indexes","Mirror DB length constraints in Pydantic; add measured indexes"),
    ]
    add_table(doc,["Priority","Area","Evidence / risk","Recommendation"],gaps,[.55,1.15,2.25,2.4],7.35)
    heading(doc,"12.1 Suggested delivery sequence",2)
    add_number(doc,"Stabilize production configuration, migrations, and transaction boundaries.")
    add_number(doc,"Build authorization-focused API integration tests and a minimal CI pipeline.")
    add_number(doc,"Correct export timestamp/collision defects and align duplicated contracts.")
    add_number(doc,"Add indexed search, readiness/observability, and authentication hardening.")
    add_number(doc,"Complete or consciously retire partial product surfaces such as collections and extra themes.")
    page_break(doc)

    heading(doc,"Appendix A. Source module map",1)
    add_table(doc,["Path","Contents"],[
        ("backend/app/main.py","FastAPI creation, CORS, router registration, health"),("backend/app/config.py","Pydantic settings and defaults"),("backend/app/database.py","Engine, session factory, declarative base"),("backend/app/models/","Seven entity modules and two association tables"),("backend/app/schemas/","Auth, user, snippet, folder, tag, collection contracts"),("backend/app/repositories/","User, snippet, folder, tag persistence services"),("backend/app/routers/","Nine versioned feature routers"),("backend/app/middleware/auth.py","HTTP bearer current-user dependency"),("backend/app/utils/","JWT and password helpers"),("frontend/src/App.tsx","Route graph and global providers"),("frontend/src/api/","Axios transport and feature clients"),("frontend/src/pages/","Ten feature screens"),("frontend/src/components/","Auth, layout, search, snippet, and UI primitives"),("frontend/src/store/","Persisted authentication and UI state"),("frontend/src/types/","Shared client domain interfaces"),("docker-compose.yml","Development three-service topology"),("backend/Dockerfile","Python/Uvicorn API image"),("frontend/Dockerfile + nginx.conf","Static production UI image and API proxy"),("railway.toml","Backend Railway build/deploy/health configuration")],[2.55,3.8],8.1)
    heading(doc,"Appendix B. Dependency inventory",1)
    add_table(doc,["Runtime","Key pinned/direct dependencies"],[
        ("Backend","FastAPI 0.111, Uvicorn 0.29, SQLAlchemy 2.0.30, Alembic 1.13.1, psycopg2-binary 2.9.9, python-jose 3.3, bcrypt 4.1.3, Pydantic 2.7.1, pydantic-settings 2.2.1"),("Frontend","React 18.2, React Router 6.22, TanStack Query 5.28, Axios 1.6, Zustand 4.5, Monaco React 4.6, Framer Motion 11, Radix primitives, Tailwind 3.4, Vite 5.2, TypeScript 5.4"),("Containers","Python 3.12 slim, Node 20 Alpine builder/dev, Nginx Alpine, PostgreSQL 16 Alpine")],[1.2,5.15],8.0)
    heading(doc,"Appendix C. Glossary",1)
    add_table(doc,["Term","Meaning"],[
        ("Owner scope","A query predicate binding a record to current_user.id."),("JWT","Signed JSON Web Token used as the bearer credential."),("Snapshot","A SnippetVersion row containing content, title, and description at a numbered point."),("Server state","Remote API data cached and synchronized by React Query."),("Client state","Local/persisted interaction state managed by Zustand."),("Association table","Join table implementing a many-to-many relationship."),("Streaming response","FastAPI response that sends export content/file bytes without a normal JSON model."),("Readiness","Whether a service can fulfill dependent work; stronger than current shallow liveness.")],[1.45,4.9],8.3)
    add_para(doc,"End of document",9,True,MUTED,before=22,after=0,align=WD_ALIGN_PARAGRAPH.CENTER)

    # Core properties and final save.
    doc.core_properties.title="SnipStack Technical Documentation"
    doc.core_properties.subject="As-built software architecture and module reference"
    doc.core_properties.author="Codex"
    doc.core_properties.keywords="SnipStack, FastAPI, React, PostgreSQL, technical documentation"
    doc.save(DOCX)
    print(DOCX)


if __name__ == "__main__":
    build()
