from docx import Document
from docx.enum.section import WD_SECTION
from docx.enum.table import WD_CELL_VERTICAL_ALIGNMENT, WD_TABLE_ALIGNMENT
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.shared import Inches, Pt, RGBColor


OUTPUT = "docs/Aviation_Analytics_Report_Eron_Rexha_Akil_Muharremi.docx"


def set_cell_shading(cell, fill):
    tc_pr = cell._tc.get_or_add_tcPr()
    shd = OxmlElement("w:shd")
    shd.set(qn("w:fill"), fill)
    tc_pr.append(shd)


def set_cell_text(cell, text, bold=False):
    cell.text = ""
    paragraph = cell.paragraphs[0]
    paragraph.alignment = WD_ALIGN_PARAGRAPH.LEFT
    run = paragraph.add_run(text)
    run.bold = bold
    run.font.size = Pt(10)
    cell.vertical_alignment = WD_CELL_VERTICAL_ALIGNMENT.CENTER


def add_table(document, headers, rows, widths=None):
    table = document.add_table(rows=1, cols=len(headers))
    table.alignment = WD_TABLE_ALIGNMENT.CENTER
    table.style = "Table Grid"
    hdr = table.rows[0].cells
    for i, header in enumerate(headers):
      set_cell_text(hdr[i], header, bold=True)
      set_cell_shading(hdr[i], "F2F4F7")
      if widths:
          hdr[i].width = Inches(widths[i])
    for row in rows:
        cells = table.add_row().cells
        for i, value in enumerate(row):
            set_cell_text(cells[i], str(value))
            if widths:
                cells[i].width = Inches(widths[i])
    document.add_paragraph()
    return table


def add_code_block(document, text):
    paragraph = document.add_paragraph()
    paragraph.paragraph_format.space_after = Pt(8)
    run = paragraph.add_run(text)
    run.font.name = "Courier New"
    run.font.size = Pt(9)


def add_bullet(document, text):
    document.add_paragraph(text, style="List Bullet")


def add_number(document, text):
    document.add_paragraph(text, style="List Number")


doc = Document()
section = doc.sections[0]
section.top_margin = Inches(1)
section.bottom_margin = Inches(1)
section.left_margin = Inches(1)
section.right_margin = Inches(1)

styles = doc.styles
styles["Normal"].font.name = "Calibri"
styles["Normal"].font.size = Pt(11)

for style_name, size, color in [
    ("Heading 1", 16, RGBColor(46, 116, 181)),
    ("Heading 2", 13, RGBColor(46, 116, 181)),
    ("Heading 3", 12, RGBColor(31, 77, 120)),
]:
    style = styles[style_name]
    style.font.name = "Calibri"
    style.font.size = Pt(size)
    style.font.color.rgb = color
    style.paragraph_format.space_before = Pt(10)
    style.paragraph_format.space_after = Pt(5)

title = doc.add_paragraph()
title.alignment = WD_ALIGN_PARAGRAPH.CENTER
run = title.add_run("A MongoDB-Based Aviation Analytics System")
run.bold = True
run.font.size = Pt(22)
run.font.color.rgb = RGBColor(11, 37, 69)

subtitle = doc.add_paragraph()
subtitle.alignment = WD_ALIGN_PARAGRAPH.CENTER
run = subtitle.add_run("Project Work Exam 1 - Non-Relational Databases")
run.font.size = Pt(13)
run.font.color.rgb = RGBColor(85, 85, 85)

doc.add_paragraph()
metadata = [
    ("Course", "Non-Relational Databases"),
    ("Examination form", "Project Work, practical application-oriented exam"),
    ("Students", "Eron Rexha and Akil Muharremi"),
    ("Prototype", "Node.js, Express, MongoDB, HTML/CSS/JavaScript"),
    ("Dataset", "Kaggle Flights and Airports Data: flights.csv and airports.csv"),
]
add_table(doc, ["Field", "Value"], metadata, widths=[1.8, 4.7])

doc.add_heading("1. Project Overview", level=1)
doc.add_paragraph(
    "This project implements a MongoDB analytics system for flight and airport data. "
    "The system imports the required CSV files into MongoDB, stores the data in document collections, "
    "runs aggregation pipelines, and displays analytical results in a simple web application."
)
doc.add_paragraph(
    "The goal is to demonstrate document-oriented data modeling, embedding versus referencing decisions, "
    "large dataset ingestion, MongoDB aggregation pipelines, backend integration, and analytical interpretation."
)

doc.add_heading("2. Dataset Selection and Understanding", level=1)
doc.add_paragraph(
    "The required datasets are flights.csv and airports.csv from Kaggle's Flights and Airports Data. "
    "The file raw-flight-data.csv is kept only as reference material and is not used for required imports or analysis."
)
add_table(
    doc,
    ["File", "Imported fields", "Meaning"],
    [
        ("flights.csv", "DayofMonth, DayOfWeek, Carrier, OriginAirportID, DestAirportID, DepDelay, ArrDelay", "One document represents one flight record."),
        ("airports.csv", "airport_id, city, state, name", "One document represents one airport."),
    ],
    widths=[1.2, 3.2, 2.1],
)
doc.add_paragraph("The imported MongoDB database contains 2,702,218 flight documents and 365 airport documents.")
doc.add_heading("Analytical Questions", level=2)
for question in [
    "Which carriers operate the most flights, and what are their average delays?",
    "Which airports are busiest when both departures and arrivals are counted?",
    "Which routes are most common, and how delayed are they on average?",
    "Do delay and traffic patterns change by day of week?",
    "Which carriers, routes, and origin states have the highest average arrival delays?",
]:
    add_number(doc, question)

doc.add_heading("3. Schema Design", level=1)
doc.add_paragraph(
    "The project uses two MongoDB collections: flights and airports. Flight documents store the flight fields, "
    "references to the origin and destination airport IDs, and embedded airport summaries. Airport documents store "
    "the complete airport information once."
)
doc.add_heading("Schema Diagram", level=2)
add_code_block(
    doc,
    "airports collection\n"
    "  airportId, city, state, name\n"
    "          ^                         ^\n"
    "          | referenced by IDs       | embedded summaries\n"
    "flights collection\n"
    "  dayOfMonth, dayOfWeek, carrier, originAirportId, destAirportId,\n"
    "  depDelay, arrDelay, origin { airportId, name, city, state },\n"
    "  destination { airportId, name, city, state }"
)
add_table(
    doc,
    ["Collection", "Main fields", "Purpose"],
    [
        ("airports", "airportId, city, state, name", "Stores one canonical document per airport."),
        ("flights", "dayOfMonth, dayOfWeek, carrier, originAirportId, destAirportId, depDelay, arrDelay, origin, destination", "Stores one document per flight and supports analytics."),
    ],
    widths=[1.2, 3.7, 1.6],
)
doc.add_heading("Embedding vs. Referencing", level=2)
doc.add_paragraph(
    "The design uses both approaches. The full airport data is stored once in airports, while each flight embeds a "
    "small origin and destination summary. This reduces repeated lookup overhead for dashboard and route analytics. "
    "At the same time, keeping the airports collection preserves a normalized source of truth."
)
doc.add_heading("Indexes", level=2)
for index in [
    "flights.carrier for carrier analytics.",
    "flights.originAirportId and flights.destAirportId for airport counts.",
    "flights.originAirportId + flights.destAirportId for route analytics.",
    "flights.dayOfWeek for temporal trend analysis.",
    "flights.origin.state for origin-state delay analytics.",
    "flights.arrDelay for delay-ranking queries.",
    "airports.airportId unique index for airport lookup and import integrity.",
]:
    add_bullet(doc, index)

doc.add_heading("4. Data Ingestion", level=1)
doc.add_paragraph(
    "The importer in scripts/importData.js reads flights.csv and airports.csv, converts numeric fields such as IDs "
    "and delays to numbers, filters malformed rows with missing airport IDs, embeds airport summaries into flight "
    "records, and creates indexes. Flight rows are streamed with async iteration and inserted in batches so the full dataset can be imported "
    "without loading the entire CSV into memory."
)
doc.add_paragraph("Main import command:")
add_code_block(doc, "npm run import")
doc.add_paragraph("Verification commands:")
add_code_block(doc, "npm run analytics\ncurl http://localhost:3000/api/health")
doc.add_paragraph(
    "After import, the API health endpoint reported 2,702,218 flights and 365 airports. "
    "Atlas deployment was optional in the assignment, so this prototype uses a local single-node MongoDB database."
)

doc.add_heading("5. Aggregation Queries", level=1)
doc.add_paragraph(
    "The project implements seven multi-stage MongoDB aggregation pipelines in src/analytics.js. "
    "The pipelines use operators including $match, $group, $project, $sort, $limit, and $unwind."
)
add_table(
    doc,
    ["Query", "Pipeline purpose", "Main stages"],
    [
        ("Flights by carrier", "Counts flights per carrier and computes average departure and arrival delay.", "$match, $group, $project, $sort, $limit"),
        ("Busiest airports", "Counts airport traffic from both origin and destination events.", "$match, $project, $unwind, $group, $project, $sort, $limit"),
        ("Common routes", "Finds the most frequent origin-destination pairs and average arrival delay.", "$match, $group, $project, $sort, $limit"),
        ("Weekday delays", "Analyzes flight volume and average delay by day of week.", "$match, $group, $project, $sort"),
        ("Highest delay carriers", "Ranks carriers by average arrival delay after filtering tiny groups.", "$match, $group, $match, $project, $sort, $limit"),
        ("Highest delay routes", "Ranks route pairs by average arrival delay after filtering tiny groups.", "$match, $group, $match, $project, $sort, $limit"),
        ("Delay by origin state", "Compares average delays for flights grouped by origin state.", "$match, $group, $project, $sort, $limit"),
    ],
    widths=[1.5, 3.0, 2.0],
)
doc.add_heading("Example Query Results", level=2)
add_table(
    doc,
    ["Metric", "Result"],
    [
        ("Top carrier", "WN with 575,739 flights and 8.31 minutes average arrival delay."),
        ("Busiest airport", "Hartsfield-Jackson Atlanta International with 297,087 total flight events."),
        ("Most common route", "San Francisco to Los Angeles with 9,643 flights and 11.36 minutes average arrival delay."),
        ("Highest weekday arrival delay", "Day 4 with 10.74 minutes average arrival delay."),
        ("Highest delay carrier", "MQ with 13.73 minutes average arrival delay."),
        ("Highest delay origin state", "IL with 11.65 minutes average arrival delay."),
    ],
    widths=[2.0, 4.5],
)

doc.add_page_break()
doc.add_heading("6. Web Application Integration", level=1)
doc.add_paragraph(
    "The backend uses Node.js and Express with the official MongoDB driver. API endpoints under /api/analytics/:type "
    "run the aggregation pipelines and return JSON. The server caches analytics results briefly so repeated selections "
    "are faster during demonstration. The frontend uses a simple selector, HTML, CSS, and JavaScript to request results "
    "and display them in one readable table."
)
add_table(
    doc,
    ["Component", "Files", "Role"],
    [
        ("Backend", "src/server.js, src/db.js, src/analytics.js", "Connects to MongoDB and exposes health and analytics endpoints."),
        ("Frontend", "public/index.html, public/styles.css, public/app.js", "Lets the user choose analyses and view returned results."),
        ("Scripts", "scripts/importData.js, scripts/runAnalytics.js, scripts/seedSampleData.js", "Imports data, runs query examples, and seeds sample data."),
    ],
    widths=[1.2, 2.5, 2.8],
)
doc.add_paragraph("Main application commands:")
add_code_block(doc, "npm install\nnpm run seed\nnpm run analytics\nnpm start")

doc.add_heading("7. Analytical Interpretation", level=1)
for insight in [
    "Traffic is concentrated around major hub airports. Atlanta, Chicago O'Hare, Los Angeles, Dallas/Fort Worth, and Denver are the five busiest airports in the imported data.",
    "Carrier activity is uneven. WN has the largest number of flights by a wide margin, while DL, AA, UA, and US form the next group of high-volume carriers.",
    "Short high-demand routes appear frequently. San Francisco to Los Angeles and Los Angeles to San Francisco are the two busiest routes, but the reverse direction has a higher average arrival delay.",
    "Delay patterns vary by day of week. Day 4 has the highest average departure and arrival delay, while day 6 has noticeably lower delay averages.",
]:
    add_bullet(doc, insight)
doc.add_heading("Data Limitations", level=2)
doc.add_paragraph(
    "The analysis depends on the available dataset fields. The dataset does not include all possible operational causes "
    "of delay, such as weather, aircraft rotation, staffing, or runway conditions. Delay averages can also be affected "
    "by outliers, cancellations, and the time period covered by the source data."
)

doc.add_heading("8. System Summary and Reflection", level=1)
doc.add_paragraph(
    "Data flows from the CSV import scripts into MongoDB collections, then through Express API endpoints, and finally "
    "to the browser dashboard. The schema combines references and embedded airport summaries to make common analytics "
    "fast while keeping airport data organized in a separate collection."
)
doc.add_paragraph(
    "The main trade-off is controlled redundancy: airport names and locations are duplicated inside flight documents, "
    "which improves read performance for analytics but would require care if airport metadata changed frequently. "
    "For this analytical dataset, the trade-off is appropriate because airport data is stable and queries are read-heavy."
)
doc.add_heading("Scalability and Future Work", level=2)
for item in [
    "Deploy the database to MongoDB Atlas for cloud demonstration.",
    "Add charts and filters to the dashboard.",
    "Add pagination or cached summaries for very large query responses.",
    "Consider sharding if the dataset grows far beyond the current size.",
    "Extend the schema with richer carrier or airport profile pages.",
]:
    add_bullet(doc, item)
doc.add_heading("Lessons Learned", level=2)
doc.add_paragraph(
    "The project demonstrates how MongoDB can support semi-structured analytical workloads. The most important lessons "
    "were choosing document shapes around query patterns, creating useful indexes, using aggregation pipelines for "
    "analysis, and integrating database results into a working web prototype."
)

doc.add_heading("9. Deliverables Checklist", level=1)
for item in [
    "Written report covering all required phases.",
    "MongoDB import scripts and aggregation query code.",
    "Backend and frontend prototype code.",
    "Schema documentation and diagram.",
    "Query examples and analytical results.",
    "Code folder ready to submit as a zip file or Git repository.",
]:
    add_bullet(doc, item)

doc.add_page_break()
doc.add_heading("Appendix A: Important API Endpoints", level=1)
add_table(
    doc,
    ["Endpoint", "Description"],
    [
        ("/api/health", "Returns database name and document counts."),
        ("/api/analytics/carriers", "Returns carrier flight counts and average delays."),
        ("/api/analytics/airports", "Returns busiest airports by combined origin/destination traffic."),
        ("/api/analytics/routes", "Returns the most common routes and average arrival delay."),
        ("/api/analytics/weekdays", "Returns traffic and delay patterns by day of week."),
        ("/api/analytics/carrierDelays", "Returns carriers ranked by highest average arrival delay."),
        ("/api/analytics/routeDelays", "Returns routes ranked by highest average arrival delay."),
        ("/api/analytics/states", "Returns delay patterns grouped by origin state."),
    ],
    widths=[2.2, 4.3],
)

doc.add_heading("Appendix B: Example Aggregation Pipeline", level=1)
add_code_block(
    doc,
    "db.flights.aggregate([\n"
    "  { $match: { carrier: { $ne: null }, depDelay: { $type: 'number' }, arrDelay: { $type: 'number' } } },\n"
    "  { $group: { _id: '$carrier', flights: { $sum: 1 }, avgDepartureDelay: { $avg: '$depDelay' }, avgArrivalDelay: { $avg: '$arrDelay' } } },\n"
    "  { $project: { _id: 0, carrier: '$_id', flights: 1, avgDepartureDelay: { $round: ['$avgDepartureDelay', 2] }, avgArrivalDelay: { $round: ['$avgArrivalDelay', 2] } } },\n"
    "  { $sort: { flights: -1 } },\n"
    "  { $limit: 10 }\n"
    "])"
)

doc.save(OUTPUT)
print(OUTPUT)
