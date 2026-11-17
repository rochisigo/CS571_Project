import { useEffect, useState } from 'react'
import Alert from 'react-bootstrap/Alert'
import Button from 'react-bootstrap/Button'
import Card from 'react-bootstrap/Card'
import Col from 'react-bootstrap/Col'
import Container from 'react-bootstrap/Container'
import Form from 'react-bootstrap/Form'
import InputGroup from 'react-bootstrap/InputGroup'
import ListGroup from 'react-bootstrap/ListGroup'
import Row from 'react-bootstrap/Row'
import {
  ACTIVITY_LEVELS,
  DIET_TYPES,
  PACE_OPTIONS,
  calculatePlan,
  convertUnits,
  targetWeightError,
} from '../utils/calories'
import { ProgressBar } from 'react-bootstrap'

const key = import.meta.env.VITE_USDA_API_KEY;

const STORAGE_KEY = 'calorieTracker.profile'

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
  { value: 'maintain', label: 'Maintain weight' },
  { value: 'gain', label: 'Gain weight' },
]

// Reads the saved profile from the browser. Returns null if there is none.
function loadSaved() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY))
  } catch {
    return null
  }
}

const callDatabase = async () => {
  try {
    const res = await fetch(
      `https://api.nal.usda.gov/fdc/v1/foods/list?api_key=${key}`
    )
    if (!res.ok) throw new Error(`Request failed: ${res.status}`)
    console.log(await res.json())
  } catch (error) {
    console.error('Food API request failed:', error)
  }
}

// A number input with a unit label and an error message.
function NumberField({ id, label, unit, value, onChange, min, max, step = 1, required = true, error, isInvalid, help }) {
  return (
    <Form.Group controlId={id}>
      <Form.Label>
        {label} {!required && <span className="text-muted">(optional)</span>}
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

function ProfilePage() {
  const [form, setForm] = useState(() => loadSaved()?.form ?? EMPTY_FORM)
  const [plan, setPlan] = useState(() => loadSaved()?.plan ?? null)
  const [validated, setValidated] = useState(false)
  const [isStale, setIsStale] = useState(false)

  const metric = form.units === 'metric'
  const weightUnit = metric ? 'kg' : 'lb'
  const weightRange = metric ? { min: 35, max: 250 } : { min: 77, max: 550 }
  const weightError = `Enter a weight between ${weightRange.min} and ${weightRange.max} ${weightUnit}.`
  const targetError = targetWeightError(form)

  const update = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }))
    if (plan) setIsStale(true)
  }

  const changeUnits = (units) => {
    setForm((prev) => convertUnits(prev, units))
    if (plan) setIsStale(true)
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    setValidated(true)
    if (!e.currentTarget.checkValidity() || targetError) return

    const newPlan = calculatePlan(form)
    setPlan(newPlan)
    setIsStale(false)
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ form, plan: newPlan }))
    } catch {
      // Saving is optional, so the page still works if storage is blocked.
    }
  }

  const handleReset = () => {
    setForm(EMPTY_FORM)
    setPlan(null)
    setValidated(false)
    setIsStale(false)
    try {
      localStorage.removeItem(STORAGE_KEY)
    } catch {
      // Nothing to clear.
    }
  }

  return (
    <>
      <header className="page-header">
        <Container>
          <h1 className="h3 mb-1">Calorie Tracker</h1>
          <p className="text-muted mb-0">
            Tell us about yourself and we&apos;ll estimate how many calories you need each day.
          </p>
        </Container>
      </header>

      <Container className="py-4">
        <Row className="g-4">
          <Col lg={7}>
            <Form noValidate validated={validated} onSubmit={handleSubmit}>
              {/* About you */}
              <Card className="mb-3">
                <Card.Header as="h2" className="h6 mb-0">
                  About you
                </Card.Header>
                <Card.Body>
                  <Row className="g-3">
                    <Col sm={6}>
                      <Form.Group controlId="name">
                        <Form.Label>
                          Name <span className="text-muted">(optional)</span>
                        </Form.Label>
                        <Form.Control
                          type="text"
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
                      <Form.Label className="d-block mb-1">Sex</Form.Label>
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
                      <Form.Text muted className="d-block">
                        Used by the calorie formula.
                      </Form.Text>
                    </Col>
                  </Row>
                </Card.Body>
              </Card>

              {/* Body measurements */}
              <Card className="mb-3">
                <Card.Header as="h2" className="h6 mb-0">
                  Body measurements
                </Card.Header>
                <Card.Body>
                  <div className="mb-3">
                    <Form.Label className="d-block mb-1">Units</Form.Label>
                    <Form.Check
                      inline
                      type="radio"
                      id="units-metric"
                      name="units"
                      label="Metric (kg, cm)"
                      checked={metric}
                      onChange={() => changeUnits('metric')}
                    />
                    <Form.Check
                      inline
                      type="radio"
                      id="units-imperial"
                      name="units"
                      label="Imperial (lb, ft)"
                      checked={!metric}
                      onChange={() => changeUnits('imperial')}
                    />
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
                        help="Leave blank if you don't know it."
                      />
                    </Col>
                  </Row>
                </Card.Body>
              </Card>

              {/* Activity */}
              <Card className="mb-3">
                <Card.Header as="h2" className="h6 mb-0">
                  Activity level
                </Card.Header>
                <Card.Body>
                  <p className="text-muted small mb-2">Pick the one that matches a typical week, including your job.</p>
                  {ACTIVITY_LEVELS.map((level, i) => (
                    <Form.Check
                      key={level.value}
                      type="radio"
                      id={`activity-${level.value}`}
                      name="activity"
                      className="mb-2"
                      required
                      checked={form.activity === level.value}
                      onChange={() => update('activity', level.value)}
                      label={
                        <>
                          {level.label} <span className="text-muted">({level.description.toLowerCase()})</span>
                        </>
                      }
                      feedback={i === ACTIVITY_LEVELS.length - 1 ? 'Choose an activity level.' : undefined}
                      feedbackType="invalid"
                    />
                  ))}
                </Card.Body>
              </Card>

              {/* Goal */}
              <Card className="mb-3">
                <Card.Header as="h2" className="h6 mb-0">
                  Your goal
                </Card.Header>
                <Card.Body>
                  <Row className="g-3">
                    <Col sm={form.goal === 'maintain' ? 12 : 4}>
                      <Form.Group controlId="goal">
                        <Form.Label>Goal</Form.Label>
                        <Form.Select value={form.goal} onChange={(e) => update('goal', e.target.value)}>
                          {GOALS.map((g) => (
                            <option key={g.value} value={g.value}>
                              {g.label}
                            </option>
                          ))}
                        </Form.Select>
                      </Form.Group>
                    </Col>
                    {form.goal !== 'maintain' && (
                      <>
                        <Col sm={4}>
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
                        <Col sm={4}>
                          <Form.Group controlId="pace">
                            <Form.Label>Pace per week</Form.Label>
                            <Form.Select value={form.pace} onChange={(e) => update('pace', e.target.value)}>
                              {PACE_OPTIONS.map((p, i) => (
                                <option key={p.label} value={i}>
                                  {metric ? p.kg : p.lb} {weightUnit} ({p.label.toLowerCase()})
                                </option>
                              ))}
                            </Form.Select>
                          </Form.Group>
                        </Col>
                      </>
                    )}
                  </Row>
                </Card.Body>
              </Card>

              {/* Eating habits */}
              <Card className="mb-3">
                <Card.Header as="h2" className="h6 mb-0">
                  Eating habits
                </Card.Header>
                <Card.Body>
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
                      </Form.Group>
                    </Col>
                    <Col sm={6}>
                      <Form.Group controlId="meals">
                        <Form.Label>Meals per day</Form.Label>
                        <Form.Select value={form.meals} onChange={(e) => update('meals', e.target.value)}>
                          {[2, 3, 4, 5, 6].map((n) => (
                            <option key={n} value={n}>
                              {n}
                            </option>
                          ))}
                        </Form.Select>
                      </Form.Group>
                    </Col>
                  </Row>
                </Card.Body>
              </Card>

              <div className="d-flex gap-2">
                <Button type="submit" variant="primary">
                  {plan ? 'Recalculate' : 'Calculate'}
                </Button>
                <Button type="button" variant="outline-secondary" onClick={handleReset}>
                  Reset
                </Button>
              </div>
            </Form>
          </Col>

          <Col lg={5}>
            <div>
              <Results plan={plan} isStale={isStale} />
            </div>
          </Col>
        </Row>
      </Container>
    </>
  )
}

function Results({ plan, isStale }) {
  if (!plan) {
    return (
      <Card>
        <Card.Header as="h2" className="h6 mb-0">
          Results
        </Card.Header>
        <Card.Body className="text-muted">Fill in the form and press Calculate to see your daily target.</Card.Body>
      </Card>
    )
  }

  const unit = plan.units === 'metric' ? 'kg' : 'lb'
  let goalText = {
    lose: `${plan.dailyDifference} kcal less than maintenance, to lose about ${plan.weeklyChange} ${unit} a week.`,
    gain: `${plan.dailyDifference} kcal more than maintenance, to gain about ${plan.weeklyChange} ${unit} a week.`,
    maintain: 'Eat about this much to keep your current weight.',
  }[plan.goal]
  if (plan.goal === 'lose' && plan.dailyDifference === 0) {
    goalText = 'Your maintenance calories are already near the minimum, so this target will not create a deficit.'
  }

  return (
    <Card>
      <Card.Header as="h2" className="h6 mb-0">
        {plan.name ? `Results for ${plan.name}` : 'Results'}
      </Card.Header>
      <Card.Body>
        {isStale && (
          <Alert variant="warning" className="py-2 small">
            You changed the form. Press Recalculate to update these numbers.
          </Alert>
        )}
        <p className="text-muted mb-0">Daily target</p>
        <p className="display-6 fw-bold mb-1">{plan.target.toLocaleString()} kcal</p>
        <p>{goalText}</p>

        {plan.raisedToMinimum && (
          <Alert variant="info" className="small">
            Your target was raised to {plan.minimum.toLocaleString()} kcal, a common minimum for eating without a
            doctor&apos;s supervision, so the change will be slower than the pace you picked.
          </Alert>
        )}

        <ListGroup className="mb-3">
          <ListGroup.Item className="d-flex justify-content-between">
            <span>Maintenance</span>
            <span>{plan.maintenance.toLocaleString()} kcal</span>
          </ListGroup.Item>
          <ListGroup.Item className="d-flex justify-content-between">
            <span>Resting (BMR)</span>
            <span>{plan.bmr.toLocaleString()} kcal</span>
          </ListGroup.Item>
          {plan.weeksToTarget && (
            <ListGroup.Item className="d-flex justify-content-between">
              <span>
                Time to reach {plan.targetWeight} {unit}
              </span>
              <span>about {plan.weeksToTarget} weeks</span>
            </ListGroup.Item>
          )}
        </ListGroup>

        <h3 className="h6">Suggested macros</h3>
        <ListGroup className="mb-3">
          <ListGroup.Item variant="primary" className="d-flex justify-content-between">
            <span>Protein</span>
            <span>{plan.macros.protein} g</span>
          </ListGroup.Item>
          <ListGroup.Item variant="warning" className="d-flex justify-content-between">
            <span>Carbs</span>
            <span>{plan.macros.carbs} g</span>
          </ListGroup.Item>
          <ListGroup.Item variant="success" className="d-flex justify-content-between">
            <span>Fat</span>
            <span>{plan.macros.fat} g</span>
          </ListGroup.Item>
        </ListGroup>

        <p className="text-muted small mb-0">
          Estimated with the {plan.formula} formula. These are estimates, not medical advice.
        </p>

        <h3 className="h6">Macro Fulfillment</h3>

        <div>
          <p style={{marginBottom: 5, marginTop: 5}}>Calories</p>
          <ProgressBar variant="danger" now={15} />
        </div>

        <div>
          <p style={{marginBottom: 5, marginTop: 5}}>Protein</p>
          <ProgressBar variant="info" now={39} />
        </div>

        <div>
          <p style={{marginBottom: 5, marginTop: 5}}>Carbs</p>
          <ProgressBar variant="warning" now={28} />
        </div>

        <div>
          <p style={{marginBottom: 5, marginTop: 5}}>Fat</p>
          <ProgressBar variant="success" now={10} />
        </div>
      </Card.Body>

      <Button type="button" variant="outline-secondary" onClick={callDatabase}>
        Test Call to Database
      </Button>
    </Card>
  )
}

export default ProfilePage
