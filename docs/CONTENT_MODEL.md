# Content model guide

The admin's Research Content module uses a shared `ContentItem` model. This keeps the different record categories editable from one admin interface while preserving a separate section key.

Allowed sections:
- `publications`
- `patents`
- `projects`
- `conferences`
- `reviews`
- `student-projects`

Each content record has common fields: title, summary, year, status, externalLink, imageUrl, `data` (extra structured fields), `isPublished` and `sortOrder`.

Example publication `data` object:

```json
{
  "authors": "Author A; Author B; Tamil Selvan M",
  "journal": "Journal of Natural Fibers",
  "publisher": "Taylor & Francis",
  "indexing": "SCI / WoS",
  "quartile": "Q2",
  "doi": "10.xxxx/example",
  "impactFactor": "Verify current value"
}
```

Example patent `data` object:

```json
{
  "applicationNumber": "",
  "status": "Published",
  "inventors": "",
  "jurisdiction": "India"
}
```

Example funded project `data` object:

```json
{
  "fundingAgency": "TNSCST",
  "sanctionedAmount": "",
  "projectRole": "",
  "duration": "",
  "status": "Completed"
}
```

Example conference `data` object:

```json
{
  "conferenceName": "",
  "venue": "",
  "presentationTitle": "",
  "participationType": "Oral presentation"
}
```

Example reviewer activity `data` object:

```json
{
  "journal": "",
  "publisher": "",
  "reviewYear": "",
  "recognitionUrl": ""
}
```

Certificates are stored in the separate `Document` collection with category `certificate`; they are never returned by public document APIs.
