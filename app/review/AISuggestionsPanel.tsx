'use client'

import { useState, useEffect, useCallback } from 'react'
import type { Shop, Product, ShopMetadata } from '@/types/shop'
import type { Suggestion, SuggestionField } from '@/lib/openai/suggestFields'
import styles from './AISuggestionsPanel.module.css'

interface AISuggestionsPanelProps {
  shop: Partial<Shop>
  onApplySuggestion: (fields: AppliedFields) => void
}

export interface AppliedFields {
  // Simple info fields
  tagline?: string
  about_us?: string
  opening_hours?: string
  address?: string
  features?: string[]
  // Support appending products
  products?: Product[]
  // Custom metadata key/value pairs
  metadataKey?: string
  metadataValues?: Record<string, string>[]
  // Strongly typed robust metadata
  structuredMetadata?: Partial<ShopMetadata>
  // Arbitrary key → value map for other text fields
  raw?: Record<string, string>
}

interface CardState {
  expanded: boolean
  accepted: boolean
  fieldValues: Record<string, string>
}

function SuggestionCard({
  suggestion,
  onApply,
  onDismiss,
}: {
  suggestion: Suggestion
  onApply: (fields: AppliedFields) => void
  onDismiss: () => void
}) {
  const [state, setState] = useState<CardState>({
    expanded: false,
    accepted: false,
    fieldValues: suggestion.prefilledValues || {},
  })

  const toggleExpand = () => {
    if (state.accepted) return
    setState(prev => ({ ...prev, expanded: !prev.expanded }))
  }

  const handleFieldChange = (key: string, value: string | boolean) => {
    const stringValue = typeof value === 'boolean' ? (value ? 'true' : 'false') : value
    setState(prev => ({ ...prev, fieldValues: { ...prev.fieldValues, [key]: stringValue } }))
  }

  const handleApply = () => {
    const vals = state.fieldValues
    const applied: AppliedFields = {}

    // Map well-known field keys to the shop model
    const infoKeyMap: Record<string, keyof AppliedFields> = {
      tagline: 'tagline',
      about_us: 'about_us',
      opening_hours: 'opening_hours',
      address: 'address',
    }

    let hasKnownKey = false

    suggestion.fields.forEach(field => {
      const mappedKey = infoKeyMap[field.key]
      if (mappedKey) {
        hasKnownKey = true
        if (field.key === 'features') {
          applied.features = vals[field.key]?.split(',').map(s => s.trim()).filter(Boolean) || []
        } else {
          (applied as any)[mappedKey] = vals[field.key] || ''
        }
      }
    })

    if (!hasKnownKey) {
      // It's either a features field, products, or metadata
      const featField = suggestion.fields.find(f => f.key === 'features')
      if (featField) {
        applied.features = vals['features']?.split(',').map(s => s.trim()).filter(Boolean) || []
      } else if (suggestion.section === 'products') {
        const productVals = vals[suggestion.fields[0].key] || ''
        // Commas might separate multiple products, or just one
        applied.products = productVals.split(',').map(s => ({ name: s.trim() })).filter(p => !!p.name)
      } else if (suggestion.section === 'metadata') {
        
        // --- Robust Metadata Handling ---
        applied.structuredMetadata = applied.structuredMetadata || {}
        let handledAsRobust = false

        if (vals['payment_methods']) {
          applied.structuredMetadata.payment_methods = vals['payment_methods'].split(',').map(s => s.trim()).filter(Boolean)
          handledAsRobust = true
        }
        if (vals['whatsapp_ordering_enabled']) {
          applied.structuredMetadata.whatsapp_ordering = { enabled: vals['whatsapp_ordering_enabled'] === 'true' }
          handledAsRobust = true
        }
        if (vals['home_delivery_available']) {
          applied.structuredMetadata.home_delivery = {
            available: vals['home_delivery_available'] === 'true',
            radius_km: vals['home_delivery_radius'] ? parseFloat(vals['home_delivery_radius']) : undefined
          }
          handledAsRobust = true
        }
        if (vals['returns_policy']) {
          applied.structuredMetadata.returns_policy = {
            allowed: true,
            condition: vals['returns_policy']
          }
          handledAsRobust = true
        }
        if (vals['special_events']) {
          applied.structuredMetadata.special_events = [{ title: vals['special_events'] }]
          handledAsRobust = true
        }

        if (!handledAsRobust) {
          // Collect all field values as an arbitrary metadata array element (legacy)
          const record: Record<string, string> = {}
          suggestion.fields.forEach(f => { record[f.key] = vals[f.key] || '' })
          applied.metadataKey = suggestion.id
          applied.metadataValues = [record]
        }
      } else {
        // Generic — store as raw
        applied.raw = {}
        suggestion.fields.forEach(f => { applied.raw![f.key] = vals[f.key] || '' })
      }
    }

    onApply(applied)
    setState(prev => ({ ...prev, accepted: true, expanded: false }))
  }

  return (
    <div className={`${styles.suggestionCard} ${state.accepted ? styles.accepted : ''}`}>
      {state.accepted ? (
        <div className={styles.acceptedTick}>
          ✓ Added to your store!
        </div>
      ) : (
        <>
          {/* Card Header — always visible, click to expand */}
          <div className={styles.cardTop} role="button" onClick={toggleExpand} style={{ cursor: 'pointer' }}>
            <div className={styles.cardIcon}>{suggestion.icon}</div>
            <div className={styles.cardBody}>
              <div className={styles.cardTitle}>{suggestion.title}</div>
              <div className={styles.cardDesc}>{suggestion.description}</div>
            </div>
          </div>

          {/* Expanded fields */}
          {state.expanded && (
            <div className={styles.fieldsExpanded}>
              {suggestion.fields.map((field: SuggestionField) => (
                <div key={field.key} className={styles.fieldRow}>
                  <label className={styles.fieldLabel}>{field.label}</label>
                  {field.type === 'textarea' ? (
                    <textarea
                      className={styles.fieldTextarea}
                      placeholder={field.placeholder}
                      value={state.fieldValues[field.key] || ''}
                      onChange={e => handleFieldChange(field.key, e.target.value)}
                      rows={3}
                    />
                  ) : (
                    <input
                      type={field.type === 'number' ? 'number' : 'text'}
                      className={styles.fieldInput}
                      placeholder={field.placeholder}
                      value={state.fieldValues[field.key] || ''}
                      onChange={e => handleFieldChange(field.key, e.target.value)}
                    />
                  )}
                </div>
              ))}

              <div className={styles.cardActions}>
                <button className={styles.addBtn} onClick={handleApply}>
                  ✨ Add to my store
                </button>
                <button
                  className={styles.dismissBtn}
                  onClick={e => { e.stopPropagation(); setState(prev => ({ ...prev, expanded: false })) }}
                  title="Collapse"
                >
                  ✕
                </button>
              </div>
            </div>
          )}

          {/* Action row when collapsed */}
          {!state.expanded && (
            <div className={styles.cardActions}>
              <button className={styles.addBtn} onClick={toggleExpand}>
                + Add this
              </button>
              <button
                className={styles.dismissBtn}
                onClick={e => { e.stopPropagation(); onDismiss() }}
                title="Dismiss"
              >
                ✕
              </button>
            </div>
          )}
        </>
      )}
    </div>
  )
}

export default function AISuggestionsPanel({ shop, onApplySuggestion }: AISuggestionsPanelProps) {
  const [suggestions, setSuggestions] = useState<Suggestion[]>([])
  const [dismissed, setDismissed] = useState<Set<string>>(new Set())
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')
  const [hasFetched, setHasFetched] = useState(false)

  const fetchSuggestions = useCallback(async () => {
    setIsLoading(true)
    setError('')

    try {
      const res = await fetch('/api/suggest', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ shop }),
      })

      const data = await res.json()

      if (!res.ok) {
        throw new Error(data.error || 'Could not get suggestions')
      }

      // Append new suggestions, avoid duplicates by ID
      setSuggestions(prev => {
        const existingIds = new Set(prev.map(s => s.id))
        const fresh = (data.suggestions as Suggestion[]).filter(s => !existingIds.has(s.id))
        return [...prev, ...fresh]
      })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong')
    } finally {
      setIsLoading(false)
      setHasFetched(true)
    }
  }, [shop])

  // Auto-fetch on first mount
  useEffect(() => {
    if (!hasFetched) {
      fetchSuggestions()
    }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const visibleSuggestions = suggestions.filter(s => !dismissed.has(s.id))

  return (
    <div className={styles.panel}>
      <div className={styles.panelSticky}>
        {/* Header */}
        <div className={styles.panelHeader}>
          <span style={{ fontSize: 22 }}>✨</span>
          <span className={styles.panelTitle}>AI Suggestions</span>
          <span className={styles.panelBadge}>Smart</span>
        </div>
        <p className={styles.panelSubtitle}>
          Based on your shop type, here&apos;s what could make your website more complete and trusted by customers.
        </p>

        {/* Loading state */}
        {isLoading && (
          <>
            <div className={styles.loadingLabel}>
              <div className={styles.dotsSpinner}>
                <span /><span /><span />
              </div>
              AI is thinking of suggestions…
            </div>
            <div className={styles.loadingState}>
              <div className={styles.skeletonCard} style={{ height: 90 }} />
              <div className={styles.skeletonCard} style={{ height: 90 }} />
              <div className={styles.skeletonCard} style={{ height: 90 }} />
            </div>
          </>
        )}

        {/* Error state */}
        {!isLoading && error && (
          <div className={styles.errorState}>
            ⚠️ {error}
          </div>
        )}

        {/* Suggestion cards */}
        {!isLoading && visibleSuggestions.length > 0 && (
          <div className={styles.cardsList}>
            {visibleSuggestions.map(s => (
              <SuggestionCard
                key={s.id}
                suggestion={s}
                onApply={onApplySuggestion}
                onDismiss={() => setDismissed(prev => new Set([...prev, s.id]))}
              />
            ))}
          </div>
        )}

        {/* Empty state (after fetch, no suggestions) */}
        {!isLoading && !error && hasFetched && visibleSuggestions.length === 0 && (
          <div className={styles.emptyState}>
            🎉 Your store info looks great! Click below for more ideas.
          </div>
        )}

        {/* Get more suggestions button */}
        {hasFetched && (
          <button
            className={styles.moreBtn}
            onClick={fetchSuggestions}
            disabled={isLoading}
          >
            {isLoading ? (
              <>
                <div className={styles.dotsSpinner}>
                  <span /><span /><span />
                </div>
                Thinking…
              </>
            ) : (
              <>✨ Get more ideas</>
            )}
          </button>
        )}
      </div>
    </div>
  )
}
