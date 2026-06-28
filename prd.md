# Product Requirements Document (PRD)

# Project Name

**DreamWorld AI** (Working Title)

---

# Vision

DreamWorld AI is an AI-native social simulation platform where users can create any scenario using natural language and immediately enter a living world populated by autonomous AI characters.

Unlike traditional chatbots, DreamWorld is not conversation-centric.

It is **world-centric.**

The world exists independently of the user.

Characters have memories, personalities, relationships, goals, emotions, and autonomy.

The user joins the world as another participant.

Every important visual change is reflected by continuously generated anime-style artwork.

The long-term vision is to make users feel as if they are inside an interactive anime rather than talking to an AI.

---

# Core Principles

1. The World State is the single source of truth.
2. Characters never invent information outside the World State.
3. Images are generated from the World State, never directly from chat.
4. Characters behave independently.
5. Every subsystem communicates through structured data.
6. The system must be scalable to hundreds of concurrent worlds.

---

# User Flow

User enters:

> Four college friends are spending the weekend at Goa Beach.

System automatically:

* Creates the world
* Creates characters
* Generates personalities
* Generates relationships
* Creates initial memories
* Creates timeline
* Creates current location
* Generates first anime illustration
* Opens group chat

The user joins the chat naturally.

---

# Functional Requirements

## 1. World Creation Engine

Input:

Natural language scenario

Output:

Structured World State

Example:

* location
* time
* weather
* environment
* objects
* events
* atmosphere

---

## 2. Character Generation Engine

Automatically create:

* Name
* Age
* Gender
* Appearance
* Personality
* Speaking Style
* Goals
* Secrets
* Likes
* Dislikes
* Mood
* Relationships
* Inventory
* Memory

Each character receives a unique ID.

---

## 3. Character Memory

Each character stores:

Short-term Memory

Recent conversation

Long-term Memory

Major events

Relationship Memory

Interactions with every character

Personal Memory

Goals

Beliefs

Secrets

Inventory

---

## 4. Relationship Engine

Relationship score exists between every pair.

Friendship

Trust

Respect

Fear

Love

Jealousy

Anger

These values evolve automatically.

---

## 5. World State

Contains:

Location

Time

Weather

Objects

Events

Timeline

Scene Description

NPC Positions

Active Tasks

Current Visual Scene

This object is the source of truth for every module.

---

## 6. Conversation Engine

When user sends message:

Update World State

↓

Characters think independently

↓

Characters generate responses

↓

Relationship updates

↓

World updates

↓

Scene updates

↓

Image generation

---

## 7. Image Engine

Uses Animagine XL.

Input:

Structured World State

Never raw chat.

Output:

Anime illustration.

Regenerate only when:

Location changes

Weather changes

Character movement

Major action

Scene transition

New object

Emotion changes affecting scene

---

## 8. Prompt Builder

Creates image prompts automatically.

Reads:

World

Characters

Camera

Lighting

Action

Emotion

Environment

Produces optimized image prompt.

---

## 9. Memory Compression

Never send complete chat history.

Instead:

Recent Messages

*

World Summary

*

Character Memory

*

Relationship Summary

Generate summaries periodically.

---

## 10. Timeline Engine

Every important event becomes immutable.

Example:

Arrival

Dinner

Storm

Beach Walk

Cafe

Allows replay and future branching.

---

# Backend Architecture

API Gateway

↓

World Engine

↓

Character Engine

↓

Memory Engine

↓

Relationship Engine

↓

Prompt Builder

↓

Image Generator

↓

Response Aggregator

---

# Database

PostgreSQL

Persistent Storage

Redis

Current session

Recent messages

Current world

Queues

Image cache

---

# API Endpoints

POST /create-world

POST /send-message

POST /generate-image

POST /regenerate-scene

GET /world

GET /characters

GET /timeline

GET /relationships

GET /scene

POST /fork-world

DELETE /world

---

# Character Data Model

id

name

appearance

personality

goals

inventory

emotion

energy

relationship map

memory summary

current action

current location

status

---

# World Data Model

world_id

location

time

weather

environment

scene description

active events

timeline

current image

active characters

objects

music

camera angle

lighting

---

# Message Processing Pipeline

User Message

↓

Intent Analysis

↓

World Update

↓

Relationship Update

↓

Character Thinking (parallel)

↓

Message Generation

↓

Scene Change Detection

↓

Image Queue

↓

Response

---

# Scene Change Detection

Image generation should NOT happen after every message.

Generate only if:

Character moves

Weather changes

Object changes

Location changes

Action changes

Lighting changes

Camera changes

Otherwise keep previous image.

---

# Image Queue

If multiple scene changes occur rapidly:

Cancel previous generations.

Only latest scene is rendered.

Never waste GPU time.

---

# Context Strategy

Every AI request receives:

World Summary

Recent Messages

Character Memory

Relationship Summary

Current Scene

Goal

Never entire history.

---

# Performance Optimizations

Parallel LLM calls.

Redis cache.

Summary-based context.

Background image generation.

Lazy relationship updates.

Incremental world updates.

Scene diff detection.

---

# Edge Cases

Character dies

Character leaves world

User edits history

World reset

Character duplication

Conflicting user commands

Empty conversations

Network interruption

Image generation failure

LLM timeout

GPU unavailable

Timeline branching

Concurrent users

---

# Frontend

Homepage

Scenario creation

Loading animation

World dashboard

Large anime scene

Character list

Group chat

Timeline

Relationship graph

Scene history

Settings

---

# Future Features

Voice synthesis

Live animation

Video generation

Multiple simultaneous worlds

VR mode

Shared multiplayer worlds

NPC economy

Quest generation

Persistent online worlds

Character aging

Seasonal changes

Emotional facial expressions

Autonomous conversations when user is idle

Real-time music generation

---

# MVP Scope

Must Include

World generation

Character generation

Group chat

World State

Memory system

Relationship engine

Timeline

Anime image generation

Scene updates

Context compression

Fast API backend

Responsive frontend

Should Not Include (MVP)

Voice

Video

Multiplayer

VR

Economy

Quests

Animation

Those belong in later phases after the simulation architecture is stable.
