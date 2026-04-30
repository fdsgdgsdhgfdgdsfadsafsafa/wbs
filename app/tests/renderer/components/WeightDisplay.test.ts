// @vitest-environment jsdom
import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import WeightDisplay from '../../../src/renderer/components/WeightDisplay.vue'

describe('WeightDisplay', () => {
  it('displays weight value and unit', () => {
    const wrapper = mount(WeightDisplay, { props: { weight: 12.35, unit: 'kg' } })
    expect(wrapper.text()).toContain('12.35')
    expect(wrapper.text()).toContain('kg')
  })

  it('shows dash when no weight provided', () => {
    const wrapper = mount(WeightDisplay, { props: { weight: null, unit: 'kg' } })
    expect(wrapper.text()).toContain('--')
  })
})

