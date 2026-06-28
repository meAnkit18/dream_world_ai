# development.md

# DreamWorld AI Development Guidelines

## MVP Philosophy

The objective is to build the simulation as fast as possible.

Do NOT optimize for production.

Do NOT use PostgreSQL.

Do NOT use Redis.

Do NOT use Prisma.

Everything should use JSON files stored inside a `/data` directory.

The entire data layer must be abstracted so it can later be replaced with PostgreSQL without changing business logic.

---

# Tech Stack

Frontend

* React
* TypeScript
* Vite
* TailwindCSS
* Zustand
* React Router

Backend

* Node.js
* Express
* TypeScript
* Socket.IO

LLM

OpenCode Zen API

Preferred Model

deepseek-v4-flash

Fallback Models

* mimo-v2.5
* nemotron-3-ultra
* big-pickle

Image Generation

Use ONLY the existing external API.

Never run Stable Diffusion locally.

POST

```text
https://YOUR_NGROK_URL/generate
```

---

# Folder Structure

```text
dreamworld/

frontend/

backend/

data/

worlds/

characters/

messages/

images/

timelines/

relationships/

memories/

settings.json

shared/

docs/
```

---

# JSON Database

Every world owns its own folder.

Example

```text
data/

worlds/

world_001/

world.json

characters.json

messages.json

timeline.json

relationships.json

scene.json

memories.json
```

Never create one giant JSON file.

Each world must be isolated.

---

# world.json

Contains

```json
{
  "id": "",
  "title": "",
  "location": "",
  "weather": "",
  "time": "",
  "scene": "",
  "objects": [],
  "activeCharacters": [],
  "currentImage": "",
  "createdAt": ""
}
```

---

# characters.json

```json
[
  {
    "id":"",
    "name":"",
    "appearance":"",
    "personality":"",
    "emotion":"",
    "goal":"",
    "inventory":[],
    "location":"",
    "memorySummary":"",
    "relationships":{}
  }
]
```

---

# messages.json

```json
[
  {
    "id":"",
    "sender":"",
    "message":"",
    "timestamp":"",
    "type":"user"
  }
]
```

---

# timeline.json

```json
[
  {
    "id":"",
    "title":"",
    "description":"",
    "timestamp":""
  }
]
```

---

# relationships.json

```json
{
  "alex":{
      "emma":{
          "friendship":70,
          "trust":85,
          "respect":60
      }
  }
}
```

---

# memories.json

```json
{
  "alex":{
      "summary":"",
      "recent":[]
  }
}
```

---

# scene.json

```json
{
    "sceneDescription":"",
    "camera":"",
    "lighting":"",
    "image":"",
    "lastGenerated":""
}
```

---

# Backend Layers

Never access JSON directly from routes.

Use

Routes

↓

Controllers

↓

Services

↓

Repositories

↓

JSON Files

Repository layer is the only place allowed to read/write JSON.

---

# JSON Repository

Every entity must have

```text
load()

save()

create()

update()

delete()

find()

findById()
```

When PostgreSQL is added later, only repositories change.

---

# World Engine

Everything updates through the World Engine.

Never edit character JSON directly.

Never edit timeline directly.

World Engine coordinates every update.

---

# Character Engine

Each character receives

World Summary

Own Memory

Current Scene

Goal

Relationships

Recent Messages

Only this information is sent to the LLM.

---

# Image Generation

Never generate image directly from chat.

Flow

User

↓

World Update

↓

Prompt Builder

↓

Image API

↓

Save image

↓

Update scene.json

↓

Notify frontend

---

# Scene Detection

Generate image ONLY IF

Location changes

Weather changes

Object changes

Action changes

Lighting changes

Camera changes

Otherwise

Reuse previous image.

---

# Socket Events

world_created

new_message

character_reply

scene_updated

image_updated

typing

error

---

# Frontend State

Zustand

Stores

Current World

Characters

Messages

Scene

Timeline

Relationships

No duplicated state.

---

# Coding Rules

Everything in TypeScript.

Strict mode.

Never use any.

Never use global variables.

Never put business logic inside routes.

Keep files under ~300 lines where practical by extracting reusable logic.

Prefer async/await.

Use reusable services.

---

# Performance

Only load current world into memory.

Do not read every JSON file on every request.

Cache loaded JSON in memory.

Write to disk only when data changes.

Debounce disk writes where appropriate.

---

# Error Handling

If image generation fails

Keep previous image.

If LLM fails

Retry once.

If still fails

Character skips response.

Simulation continues.

---

# Development Order

1. Project setup
2. JSON repository layer
3. World Engine
4. Character Engine
5. Memory Engine
6. Timeline Engine
7. Relationship Engine
8. Chat Engine
9. LLM integration
10. Prompt Builder
11. Image Service
12. React UI
13. Socket.IO updates
14. Testing
15. Refactor for PostgreSQL compatibility

Do not skip steps. Each layer should be complete and tested before building the next.
