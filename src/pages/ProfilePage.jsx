import { useState } from 'react'
import Alert from 'react-bootstrap/Alert'
import Button from 'react-bootstrap/Button'
import Card from 'react-bootstrap/Card'
import Col from 'react-bootstrap/Col'
import Container from 'react-bootstrap/Container'
import Form from 'react-bootstrap/Form'
import InputGroup from 'react-bootstrap/InputGroup'
import Row from 'react-bootstrap/Row'
import ToggleButton from 'react-bootstrap/ToggleButton'
import ToggleButtonGroup from 'react-bootstrap/ToggleButtonGroup'
import { Link, useNavigate } from 'react-router-dom'
import {
  ACTIVITY_LEVELS,
  DIET_TYPES,
  PACE_OPTIONS,
  calculatePlan,
  convertUnits,
  targetWeightError,
} from '../utils/calories'
import { clearProfile, loadProfile, saveProfile } from '../utils/storage'

const EMPTY_FORM = {
  name: '',
  age: '',
  sex: '',
  units: 'metric',
  heightCm: '',
  heightFt: '',
  heightIn: '',
  weight: '',
  targetWeight: '',
  bodyFat: '',
  activity: '',
  goal: 'lose',
  pace: '1',
  diet: 'none',
  meals: '3',
}

const GOALS = [
  { value: 'lose', label: 'Lose weight' },
  { value: 'maintain', label: 'Maintain' },
  { value: 'gain', label: 'Gain weight' },
]

// A number input with a unit label and an error message.
function NumberField({ id, label, unit, value, onChange, min, max, step = 1, required = true, error, isInvalid, help }) {
  return (
    <Form.Group controlId={id}>
      <Form.Label>
        {label} {!required && <span className="text-muted fw-normal">(optional)</span>}
      </Form.Label>
      <InputGroup hasValidation>
        <Form.Control
          type="number"
          inputMode="decimal"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          min={min}
          max={max}
          step={step}
          required={required}
          isInvalid={isInvalid}
        />
        {unit && <InputGroup.Text>{unit}</InputGroup.Text>}
        <Form.Control.Feedback type="invalid">{error}</Form.Control.Feedback>
      </InputGroup>
      {help && <Form.Text muted>{help}</Form.Text>}
    </Form.Group>
  )
}

// A numbered heading for each form section.
function SectionTitle({ number, children }) {
  return (
    <h2 className="section-title">
      <span className="section-number">{number}</span> {children}
    </h2>
  )
}

function ProfilePage() {
  const navigate = useNavigate()
  const [form, setForm] = useState(() => loadProfile()?.form ?? EMPTY_FORM)
  const [hasPlan, setHasPlan] = useState(() => Boolean(loadProfile()?.plan))
  const [validated, setValidated] = useState(false)

  const metric = form.units === 'metric'
  const weightUnit = metric ? 'kg' : 'lb'
  const weightRange = metric ? { min: 35, max: 250 } : { min: 77, max: 550 }
  const weightError = `Enter a weight between ${weightRange.min} and ${weightRange.max} ${weightUnit}.`
  const targetError = targetWeightError(form)

  const update = (field, value) => setForm((prev) => ({ ...prev, [field]: value }))
  const changeUnits = (units) => setForm((prev) => convertUnits(prev, units))

  const handleSubmit = (e) => {
    e.preventDefault()
    setValidated(true)
    if (!e.currentTarget.checkValidity() || targetError) {
      // Scroll to the first field with an error.
      e.currentTarget.querySelector(':invalid, .is-invalid')?.scrollIntoView({ behavior: 'smooth', block: 'center' })
      return
    }
    saveProfile({ form, plan: calculatePlan(form) })
    navigate('/plan')
  }

  const handleReset = () => {
    setForm(EMPTY_FORM)
    setValidated(false)
    setHasPlan(false)
    clearProfile()
  }

  return (
    <div className="page">
      <header className="hero">
        <Container>
          <p className="hero-kicker">Step 1 of 2</p>
          <h1 className="hero-title">Set up your profile</h1>
          <p className="hero-text">
            Tell us a bit about yourself and we&apos;ll build a daily calorie target and meal plan for you.
          </p>
        </Container>
      </header>

      <Container className="page-body pb-5">
        <Row>
          <Col lg={9} xl={8} className="mx-auto">
            {hasPlan && (
              <Alert variant="success" className="section-card">
                You already have a plan. Change anything below and save to update it, or{' '}
                <Alert.Link as={Link} to="/plan">
                  go to My Plan
                </Alert.Link>
                .
              </Alert>
            )}

            <Form noValidate validated={validated} onSubmit={handleSubmit}>
              {/* 1. About you */}
              <Card className="section-card mb-4">
                <Card.Body>
                  <SectionTitle number={1}>About you</SectionTitle>
                  <Row className="g-3">
                    <Col sm={6}>
                      <Form.Group controlId="name">
                        <Form.Label>
                          Name <span className="text-muted fw-normal">(optional)</span>
                        </Form.Label>
                        <Form.Control
                          type="text"
                          placeholder="e.g. Rodrigo"
                          maxLength={40}
                          value={form.name}
                          onChange={(e) => update('name', e.target.value)}
                        />
                      </Form.Group>
                    </Col>
                    <Col sm={6}>
                      <NumberField
                        id="age"
                        label="Age"
                        unit="years"
                        value={form.age}
                        onChange={(v) => update('age', v)}
                        min={18}
                        max={100}
                        error="This calculator is for adults aged 18 to 100."
                      />
                    </Col>
                    <Col xs={12}>
                      <Form.Label className="d-block">Sex</Form.Label>
                      <Form.Text muted className="d-block mb-2">
                        Used by the calorie formula, since men and women burn calories at different rates.
                      </Form.Text>
                      <Form.Check
                        inline
                        type="radio"
                        id="sex-male"
                        name="sex"
                        label="Male"
                        required
                        checked={form.sex === 'male'}
                        onChange={() => update('sex', 'male')}
                      />
                      <Form.Check
                        inline
                        type="radio"
                        id="sex-female"
                        name="sex"
                        label="Female"
                        required
                        checked={form.sex === 'female'}
                        onChange={() => update('sex', 'female')}
                      />
                      {validated && !form.sex && <div className="invalid-feedback d-block">Choose one.</div>}
                    </Col>
                  </Row>
                </Card.Body>
              </Card>

              {/* 2. Body measurements */}
              <Card className="section-card mb-4">
                <Card.Body>
                  <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
                    <SectionTitle number={2}>Body measurements</SectionTitle>
                    <ToggleButtonGroup type="radio" name="units" value={form.units} onChange={changeUnits} size="sm">
                      <ToggleButton id="units-metric" value="metric" variant="outline-success">
                        Metric
                      </ToggleButton>
                      <ToggleButton id="units-imperial" value="imperial" variant="outline-success">
                        Imperial
                      </ToggleButton>
                    </ToggleButtonGroup>
                  </div>
                  <Row className="g-3">
                    {metric ? (
                      <Col sm={6}>
                        <NumberField
                          id="heightCm"
                          label="Height"
                          unit="cm"
                          value={form.heightCm}
                          onChange={(v) => update('heightCm', v)}
                          min={120}
                          max={230}
                          error="Enter a height between 120 and 230 cm."
                        />
                      </Col>
                    ) : (
                      <Col sm={6}>
                        <Form.Label>Height</Form.Label>
                        <Row className="g-2">
                          <Col>
                            <InputGroup hasValidation>
                              <Form.Control
                                type="number"
                                aria-label="Height in feet"
                                value={form.heightFt}
                                onChange={(e) => update('heightFt', e.target.value)}
                                min={4}
                                max={7}
                                required
                              />
                              <InputGroup.Text>ft</InputGroup.Text>
                              <Form.Control.Feedback type="invalid">4 to 7 ft.</Form.Control.Feedback>
                            </InputGroup>
                          </Col>
                          <Col>
                            <InputGroup hasValidation>
                              <Form.Control
                                type="number"
                                aria-label="Height in inches"
                                value={form.heightIn}
                                onChange={(e) => update('heightIn', e.target.value)}
                                min={0}
                                max={11}
                                required
                              />
                              <InputGroup.Text>in</InputGroup.Text>
                              <Form.Control.Feedback type="invalid">0 to 11 in.</Form.Control.Feedback>
                            </InputGroup>
                          </Col>
                        </Row>
                      </Col>
                    )}
                    <Col sm={6}>
                      <NumberField
                        id="weight"
                        label="Current weight"
                        unit={weightUnit}
                        value={form.weight}
                        onChange={(v) => update('weight', v)}
                        step={0.1}
                        {...weightRange}
                        error={weightError}
                      />
                    </Col>
                    <Col sm={6}>
                      <NumberField
                        id="bodyFat"
                        label="Body fat"
                        unit="%"
                        value={form.bodyFat}
                        onChange={(v) => update('bodyFat', v)}
                        min={5}
                        max={60}
                        step={0.1}
                        required={false}
                        error="Enter a percentage between 5 and 60."
                        help="Leave blank if you don't know it. If you add it, the estimate is more accurate."
                      />
                    </Col>
                  </Row>
                </Card.Body>
              </Card>

              {/* 3. Activity */}
              <Card className="section-card mb-4">
                <Card.Body>
                  <SectionTitle number={3}>Activity level</SectionTitle>
                  <p className="text-muted small">Pick the one that matches a typical week, including your job.</p>
                  <div className="d-grid gap-2">
                    {ACTIVITY_LEVELS.map((level, i) => (
                      <Form.Check
                        key={level.value}
                        type="radio"
                        id={`activity-${level.value}`}
                        name="activity"
                        className={`choice ${form.activity === level.value ? 'choice-selected' : ''}`}
                        required
                        checked={form.activity === level.value}
                        onChange={() => update('activity', level.value)}
                        label={
                          <>
                            <span className="fw-semibold">{level.label}</span>
                            <span className="d-block text-muted small">{level.description}</span>
                          </>
                        }
                        feedback={i === ACTIVITY_LEVELS.length - 1 ? 'Choose an activity level.' : undefined}
                        feedbackType="invalid"
                      />
                    ))}
                  </div>
                </Card.Body>
              </Card>

              {/* 4. Goal */}
              <Card className="section-card mb-4">
                <Card.Body>
                  <SectionTitle number={4}>Your goal</SectionTitle>
                  <ToggleButtonGroup
                    type="radio"
                    name="goal"
                    value={form.goal}
                    onChange={(v) => update('goal', v)}
                    className="w-100 mb-3"
                  >
                    {GOALS.map((g) => (
                      <ToggleButton key={g.value} id={`goal-${g.value}`} value={g.value} variant="outline-success">
                        {g.label}
                      </ToggleButton>
                    ))}
                  </ToggleButtonGroup>

                  {form.goal !== 'maintain' && (
                    <Row className="g-3">
                      <Col sm={6}>
                        <NumberField
                          id="targetWeight"
                          label="Target weight"
                          unit={weightUnit}
                          value={form.targetWeight}
                          onChange={(v) => update('targetWeight', v)}
                          step={0.1}
                          {...weightRange}
                          required={false}
                          isInvalid={validated && Boolean(targetError)}
                          error={targetError ?? weightError}
                        />
                      </Col>
                      <Col sm={6}>
                        <Form.Group controlId="pace">
                          <Form.Label>Pace</Form.Label>
                          <Form.Select value={form.pace} onChange={(e) => update('pace', e.target.value)}>
                            {PACE_OPTIONS.map((p, i) => (
                              <option key={p.label} value={i}>
                                {p.label}: {metric ? p.kg : p.lb} {weightUnit} per week
                              </option>
                            ))}
                          </Form.Select>
                          <Form.Text muted>Slower changes are easier to keep up.</Form.Text>
                        </Form.Group>
                      </Col>
                    </Row>
                  )}
                </Card.Body>
              </Card>

              {/* 5. Eating habits */}
              <Card className="section-card mb-4">
                <Card.Body>
                  <SectionTitle number={5}>Eating habits</SectionTitle>
                  <Row className="g-3">
                    <Col sm={6}>
                      <Form.Group controlId="diet">
                        <Form.Label>Diet</Form.Label>
                        <Form.Select value={form.diet} onChange={(e) => update('diet', e.target.value)}>
                          {DIET_TYPES.map((d) => (
                            <option key={d.value} value={d.value}>
                              {d.label}
                            </option>
                          ))}
                        </Form.Select>
                        <Form.Text muted>Your recommended meals will follow this.</Form.Text>
                      </Form.Group>
                    </Col>
                    <Col sm={6}>
                      <Form.Group controlId="meals">
                        <Form.Label>Meals per day</Form.Label>
                        <Form.Select value={form.meals} onChange={(e) => update('meals', e.target.value)}>
                          {[2, 3, 4, 5, 6].map((n) => (
                            <option key={n} value={n}>
                              {n} meals
                            </option>
                          ))}
                        </Form.Select>
                        <Form.Text muted>4 or more adds snacks.</Form.Text>
                      </Form.Group>
                    </Col>
                  </Row>
                </Card.Body>
              </Card>

              <div className="d-flex gap-2">
                <Button type="submit" variant="success" size="lg" className="flex-grow-1">
                  {hasPlan ? 'Update my plan' : 'Create my plan'} →
                </Button>
                <Button type="button" variant="outline-secondary" size="lg" onClick={handleReset}>
                  Reset
                </Button>
              </div>
            </Form>
          </Col>
        </Row>
      </Container>
    </div>
  )
}

export default ProfilePage
