'use client'

import { motion, useReducedMotion, type Transition } from 'motion/react'
import { ChevronDown } from 'lucide-react'
import { useCallback, useId, useLayoutEffect, useRef, useState, type ReactNode } from 'react'

export type BouncyAccordionItem = {
  id: string
  title: ReactNode
  description?: ReactNode
  /** Lo que va antes del título: un ícono o un número ("01"). */
  icon?: ReactNode
  disabled?: boolean
}

export type BouncyAccordionClassNames = {
  root?: string
  item?: string
  trigger?: string
  icon?: string
  title?: string
  chevron?: string
  content?: string
  description?: string
}

export interface BouncyAccordionProps {
  items: BouncyAccordionItem[]
  value?: string | null
  defaultValue?: string | null
  onValueChange?: (value: string | null) => void
  /** Con `false`, siempre queda uno abierto. */
  collapsible?: boolean
  className?: string
  classNames?: BouncyAccordionClassNames
}

const RADIUS = 24
const cx = (...partes: (string | false | null | undefined)[]) => partes.filter(Boolean).join(' ')

/** `--ui-dur` en segundos. Se lee una vez al montar: sólo mueve animaciones. */
function useDur() {
  const [dur] = useState(() => {
    if (typeof window === 'undefined') return 0.18
    const ms = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--ui-dur'))
    return ms ? ms / 1000 : 0.18
  })
  return dur
}

function useControllableValue({
  value,
  defaultValue,
  onValueChange,
}: Pick<BouncyAccordionProps, 'value' | 'defaultValue' | 'onValueChange'>) {
  const [internal, setInternal] = useState(defaultValue ?? null)
  const controlled = value !== undefined
  const current = value ?? internal
  const set = useCallback(
    (next: string | null) => {
      if (!controlled) setInternal(next)
      onValueChange?.(next)
    },
    [controlled, onValueChange],
  )
  return [current, set] as const
}

type Springs = { row: Transition; open: Transition; close: Transition; description: Transition; chevron: Transition }

function Row({
  item,
  open,
  startsGroup,
  endsGroup,
  separated,
  contentId,
  triggerId,
  reduce,
  springs,
  classNames,
  onToggle,
}: {
  item: BouncyAccordionItem
  open: boolean
  startsGroup: boolean
  endsGroup: boolean
  separated: boolean
  contentId: string
  triggerId: string
  reduce: boolean | null
  springs: Springs
  classNames?: BouncyAccordionClassNames
  onToggle: () => void
}) {
  const contentRef = useRef<HTMLDivElement>(null)
  const [contentHeight, setContentHeight] = useState(0)

  useLayoutEffect(() => {
    const node = contentRef.current
    if (!node) return
    const update = () => setContentHeight(node.offsetHeight)
    update()
    const observer = new ResizeObserver(update)
    observer.observe(node)
    return () => observer.disconnect()
  }, [])

  const seco: Transition = { duration: 0 }

  return (
    <motion.div layout="position" initial={false} style={{ marginTop: separated ? 12 : 0 }} transition={reduce ? seco : springs.row}>
      <motion.div
        data-state={open ? 'open' : 'closed'}
        initial={false}
        animate={{
          borderTopLeftRadius: startsGroup ? RADIUS : 0,
          borderTopRightRadius: startsGroup ? RADIUS : 0,
          borderBottomLeftRadius: endsGroup ? RADIUS : 0,
          borderBottomRightRadius: endsGroup ? RADIUS : 0,
        }}
        transition={reduce ? seco : springs.row}
        className={cx('overflow-hidden bg-ui-surface text-ui-ink', item.disabled && 'opacity-50', classNames?.item)}
      >
        <button
          id={triggerId}
          type="button"
          disabled={item.disabled}
          aria-expanded={open}
          aria-controls={contentId}
          onClick={onToggle}
          className={cx(
            'flex min-h-[56px] w-full items-center gap-4 px-5 py-3 text-left font-ui-text outline-none transition-colors',
            'focus-visible:bg-[color-mix(in_oklch,var(--ui-ink)_8%,transparent)] hover:bg-[color-mix(in_oklch,var(--ui-ink)_4%,transparent)]',
            'disabled:pointer-events-none',
            classNames?.trigger,
          )}
        >
          {item.icon ? <span className={cx('grid min-w-7 shrink-0 place-items-center text-ui-ink-muted', classNames?.icon)}>{item.icon}</span> : null}
          <span className={cx('min-w-0 flex-1 text-[15px] font-medium text-ui-ink', classNames?.title)}>{item.title}</span>
          <motion.span
            aria-hidden
            animate={{ rotate: open ? 180 : 0 }}
            transition={reduce ? seco : springs.chevron}
            className={cx('grid size-6 shrink-0 place-items-center text-ui-ink-muted', classNames?.chevron)}
          >
            <ChevronDown className="size-4" />
          </motion.span>
        </button>

        <motion.div
          layout="size"
          id={contentId}
          role="region"
          aria-labelledby={triggerId}
          aria-hidden={!open}
          inert={!open}
          initial={false}
          style={{ height: open && item.description ? contentHeight : 0 }}
          transition={reduce ? seco : open ? springs.open : springs.close}
          className={cx('overflow-hidden', classNames?.content)}
        >
          <motion.div ref={contentRef} animate={{ opacity: open ? 1 : 0 }} transition={reduce ? seco : springs.description} className="px-5 pb-5">
            <div className={cx('font-ui-text text-[15px] leading-6 text-ui-ink-soft', classNames?.description)}>{item.description}</div>
          </motion.div>
        </motion.div>
      </motion.div>
    </motion.div>
  )
}

/**
 * Acordeón de uno abierto a la vez. Las filas cerradas forman un bloque; la que
 * se abre se separa con rebote y redondea sus esquinas.
 */
export function BouncyAccordion({ items, value, defaultValue = null, onValueChange, collapsible = true, className, classNames }: BouncyAccordionProps) {
  const reduce = useReducedMotion()
  const baseId = useId()
  const d = useDur()
  const [active, setActive] = useControllableValue({ value, defaultValue, onValueChange })
  const activeIndex = items.findIndex((item) => item.id === active)

  // El rebote de la fila no pasa de 0.38: más, y se monta sobre la de abajo.
  const springs: Springs = {
    row: { type: 'spring', duration: d * 3.05, bounce: 0.38 },
    open: { type: 'spring', duration: d * 3.2, bounce: 0.32 },
    close: { type: 'spring', duration: d * 2.55, bounce: 0.26 },
    description: { duration: d, ease: [0.16, 1, 0.3, 1] },
    chevron: { type: 'spring', duration: d * 2.3, bounce: 0.28 },
  }

  const toggle = useCallback(
    (id: string) => {
      if (active === id) {
        if (collapsible) setActive(null)
        return
      }
      setActive(id)
    },
    [active, collapsible, setActive],
  )

  return (
    <div className={cx('w-full', className, classNames?.root)}>
      {items.map((item, index) => {
        const open = active === item.id
        const previousIsOpen = activeIndex === index - 1
        const nextIsOpen = activeIndex === index + 1
        return (
          <Row
            key={item.id}
            item={item}
            open={open}
            startsGroup={open || index === 0 || previousIsOpen}
            endsGroup={open || index === items.length - 1 || nextIsOpen}
            separated={index > 0 && (open || previousIsOpen)}
            contentId={`${baseId}-${item.id}-content`}
            triggerId={`${baseId}-${item.id}-trigger`}
            reduce={reduce}
            springs={springs}
            classNames={classNames}
            onToggle={() => toggle(item.id)}
          />
        )
      })}
    </div>
  )
}
