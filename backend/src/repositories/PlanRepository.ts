import fs from 'fs/promises'
import path from 'path'
import { fileURLToPath } from 'url'
import type { WorldPlan } from '../../../shared/types'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
const DATA_DIR = path.resolve(__dirname, '..', '..', '..', 'data')
const PLANS_DIR = path.join(DATA_DIR, 'plans')

export class PlanRepository {
  private cache: Map<string, WorldPlan> = new Map()

  async save(plan: WorldPlan): Promise<void> {
    this.cache.set(plan.id, plan)
    await fs.mkdir(PLANS_DIR, { recursive: true })
    await fs.writeFile(
      path.join(PLANS_DIR, `${plan.id}.json`),
      JSON.stringify(plan, null, 2),
    )
  }

  async load(planId: string): Promise<WorldPlan | null> {
    const cached = this.cache.get(planId)
    if (cached) return cached
    try {
      const data = await fs.readFile(path.join(PLANS_DIR, `${planId}.json`), 'utf-8')
      const plan: WorldPlan = JSON.parse(data)
      this.cache.set(planId, plan)
      return plan
    } catch {
      return null
    }
  }

  async delete(planId: string): Promise<void> {
    this.cache.delete(planId)
    try {
      await fs.unlink(path.join(PLANS_DIR, `${planId}.json`))
    } catch {}
  }
}

export const planRepository = new PlanRepository()
