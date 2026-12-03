import { useState } from 'react'
import Alert from 'react-bootstrap/Alert'
import Badge from 'react-bootstrap/Badge'
import Button from 'react-bootstrap/Button'
import Card from 'react-bootstrap/Card'
import Col from 'react-bootstrap/Col'
import Container from 'react-bootstrap/Container'
import Form from 'react-bootstrap/Form'
import ListGroup from 'react-bootstrap/ListGroup'
import ProgressBar from 'react-bootstrap/ProgressBar'
import Row from 'react-bootstrap/Row'
import { Link } from 'react-router-dom'
import { FOODS, FOODS_BY_ID } from '../data/foods'
import { buildMealPlan, describeIngredient, formatAmount, nutritionFor, totalNutrition } from '../utils/mealPlan'
import { testFoodApi } from '../utils/foodApi'
import { loadProfile, loadTodayLog, saveTodayLog } from '../utils/storage'

const fmt = (n) => Math.round(n).toLocaleString()

function PlanPage() {
  const [profile] = useState(() => loadProfile())

  if (!profile?.plan) {
    return (
      <div className="page">
        <header className="hero">
          <Container>
            <h1 className="hero-title">My Plan</h1>
          </Container>
        </header>
        <Container className="page-body pb-5">
          <Card className="section-card text-center">
            <Card.Body className="py-5">
              <div className="empty-icon" aria-hidden="true">
                📋
              </div>
              <h2 className="h4 fw-bold">You don&apos;t have a plan yet</h2>
              <p className="text-muted">Fill in your profile first and we&apos;ll build one for you.</p>
              <Button as={Link} to="/" variant="success">
                Set up my profile
              </Button>
            </Card.Body>
          </Card>
        </Container>
      </div>
    )
  }

  return <PlanContent form={profile.form} plan={profile.plan} />
}

function PlanContent({ form, plan }) {
  const [shuffle, setShuffle] = useState(0)
  const [log, setLog] = useState(() => loadTodayLog())

  const mealPlan = buildMealPlan(plan.target, form.diet, Number(form.meals), shuffle)
  const eaten = totalNutrition(log)
  const unit = plan.units === 'metric' ? 'kg' : 'lb'

  const updateLog = (items) => {
    setLog(items)
    saveTodayLog(items)
  }

  const addToLog = (newItems) => {
    const stamped = newItems.map((item, i) => ({ ...item, id: `${Date.now()}-${i}-${Math.random()}` }))
    updateLog([...log, ...stamped])
  }

  let goalText = {
    lose: `${plan.dailyDifference} kcal under maintenance to lose about ${plan.weeklyChange} ${unit} a week.`,
    gain: `${plan.dailyDifference} kcal over maintenance to gain about ${plan.weeklyChange} ${unit} a week.`,
    maintain: 'Eat about this much each day to keep your current weight.',
  }[plan.goal]
  if (plan.goal === 'lose' && plan.dailyDifference === 0) {
    goalText = 'Your maintenance calories are already near the minimum, so this target will not create a deficit.'
  }

  return (
    <div className="page">
      <header className="hero">
        <Container>
          <p className="hero-kicker">Step 2 of 2</p>
          <h1 className="hero-title">{plan.name ? `${plan.name}'s plan` : 'My Plan'}</h1>
          <p className="hero-text">{goalText}</p>
        </Container>
      </header>

      <Container className="page-body pb-5">
        {/* Recommended meal plan */}
        <Row className="g-4 mb-4">
          <Col lg={5}>
            <TargetsCard plan={plan} unit={unit} />
          </Col>
          <Col lg={7}>
            <Card className="section-card h-100">
              <Card.Body>
                <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
                  <h2 className="section-title mb-0">Recommended meals</h2>
                  <Button variant="outline-success" size="sm" onClick={() => setShuffle(shuffle + 1)}>
                    ↻ Show other meals
                  </Button>
                </div>
                <div className="d-grid gap-3">
                  {mealPlan.meals.map((meal) => (
                    <MealCard key={`${meal.slot}-${meal.id}`} meal={meal} onLog={() => addToLog(meal.items)} />
                  ))}
                </div>
                <p className="text-muted small mt-3 mb-0">
                  Whole day: {fmt(mealPlan.totals.kcal)} kcal · {fmt(mealPlan.totals.protein)} g protein ·{' '}
                  {fmt(mealPlan.totals.carbs)} g carbs · {fmt(mealPlan.totals.fat)} g fat. Portions are rounded, so the
                  totals are close to your targets but not exact.
                </p>
              </Card.Body>
            </Card>
          </Col>
        </Row>

        {/* Check your diet */}
        <h2 className="page-section-heading">Check your diet</h2>
        <Row className="g-4">
          <Col lg={7}>
            <Card className="section-card h-100">
              <Card.Body>
                <AddFoodForm onAdd={(foodId, grams) => addToLog([{ foodId, grams }])} />
                <div className="d-flex justify-content-between align-items-center mt-4 mb-2">
                  <h3 className="h6 fw-bold mb-0">Today&apos;s food</h3>
                  {log.length > 0 && (
                    <Button variant="link" size="sm" className="text-danger p-0" onClick={() => updateLog([])}>
                      Clear all
                    </Button>
                  )}
                </div>
                {log.length === 0 ? (
                  <div className="empty-log">
                    Nothing logged yet. Add a food above, or press <strong>Log this meal</strong> on a recommended
                    meal.
                  </div>
                ) : (
                  <ListGroup className="food-log">
                    {log.map((item) => (
                      <ListGroup.Item key={item.id} className="d-flex align-items-center gap-3">
                        <div className="flex-grow-1">
                          <div className="fw-semibold">{FOODS_BY_ID[item.foodId].name}</div>
                          <div className="text-muted small">{formatAmount(item.foodId, item.grams)}</div>
                        </div>
                        <div className="text-end small">
                          <div className="fw-semibold">{fmt(nutritionFor(item.foodId, item.grams).kcal)} kcal</div>
                        </div>
                        <Button
                          variant="outline-danger"
                          size="sm"
                          className="remove-btn"
                          aria-label={`Remove ${FOODS_BY_ID[item.foodId].name}`}
                          onClick={() => updateLog(log.filter((x) => x.id !== item.id))}
                        >
                          ×
                        </Button>
                      </ListGroup.Item>
                    ))}
                  </ListGroup>
                )}
              </Card.Body>
            </Card>
          </Col>
          <Col lg={5}>
            <Card className="section-card h-100">
              <Card.Body>
                <h3 className="h6 fw-bold mb-3">Today vs. your targets</h3>
                <MacroBar label="Calories" unit="kcal" current={eaten.kcal} target={plan.target} kind="calories" />
                <MacroBar label="Carbs" unit="g" current={eaten.carbs} target={plan.macros.carbs} kind="carbs" />
                <MacroBar label="Protein" unit="g" current={eaten.protein} target={plan.macros.protein} kind="protein" />
                <MacroBar label="Fat" unit="g" current={eaten.fat} target={plan.macros.fat} kind="fat" />
                <p className="text-muted small mb-3 mt-3">The food log resets each day.</p>
                {/* Brian's test call to the USDA food database. Results show in the browser console. */}
                <Button type="button" variant="outline-secondary" size="sm" onClick={testFoodApi}>
                  Test call to database
                </Button>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      </Container>
    </div>
  )
}

function TargetsCard({ plan, unit }) {
  return (
    <Card className="section-card target-card h-100">
      <Card.Body>
        <p className="results-label">Your target calories</p>
        <p className="results-number">
          {fmt(plan.target)} <span>kcal / day</span>
        </p>

        {plan.raisedToMinimum && (
          <Alert variant="info" className="small">
            Raised to {fmt(plan.minimum)} kcal, a common minimum for eating without a doctor&apos;s supervision.
          </Alert>
        )}

        <Row className="g-2 mb-3 text-center">
          <Col>
            <div className="macro macro-carbs">
              <div className="stat-value">{plan.macros.carbs} g</div>
              <div className="stat-label">Carbs</div>
            </div>
          </Col>
          <Col>
            <div className="macro macro-protein">
              <div className="stat-value">{plan.macros.protein} g</div>
              <div className="stat-label">Protein</div>
            </div>
          </Col>
          <Col>
            <div className="macro macro-fat">
              <div className="stat-value">{plan.macros.fat} g</div>
              <div className="stat-label">Fat</div>
            </div>
          </Col>
        </Row>

        <ListGroup variant="flush" className="small mb-3">
          <ListGroup.Item className="d-flex justify-content-between px-0">
            <span className="text-muted">Maintenance</span>
            <span className="fw-semibold">{fmt(plan.maintenance)} kcal</span>
          </ListGroup.Item>
          <ListGroup.Item className="d-flex justify-content-between px-0">
            <span className="text-muted">Resting (BMR)</span>
            <span className="fw-semibold">{fmt(plan.bmr)} kcal</span>
          </ListGroup.Item>
          {plan.weeksToTarget && (
            <ListGroup.Item className="d-flex justify-content-between px-0">
              <span className="text-muted">
                Time to reach {plan.targetWeight} {unit}
              </span>
              <span className="fw-semibold">about {plan.weeksToTarget} weeks</span>
            </ListGroup.Item>
          )}
        </ListGroup>

        <div className="d-flex justify-content-between align-items-center">
          <span className="text-muted small">{plan.formula} formula · estimates only</span>
          <Button as={Link} to="/" variant="outline-success" size="sm">
            Edit profile
          </Button>
        </div>
      </Card.Body>
    </Card>
  )
}

function MealCard({ meal, onLog }) {
  const [logged, setLogged] = useState(false)

  const handleLog = () => {
    onLog()
    setLogged(true)
    setTimeout(() => setLogged(false), 1500)
  }

  return (
    <div className={`meal-card meal-${meal.type}`}>
      <div className="d-flex justify-content-between align-items-start gap-2">
        <div>
          <Badge className={`meal-badge meal-badge-${meal.type}`}>{meal.label}</Badge>
          <h3 className="h6 fw-bold mt-2 mb-1">{meal.name}</h3>
        </div>
        <Button variant={logged ? 'success' : 'outline-success'} size="sm" className="text-nowrap" onClick={handleLog}>
          {logged ? '✓ Logged' : '+ Log this meal'}
        </Button>
      </div>
      <p className="small text-muted mb-2">
        {meal.items.map((item) => describeIngredient(item.foodId, item.grams)).join(', ')}
      </p>
      <div className="meal-macros">
        <span>
          <strong>{fmt(meal.totals.kcal)}</strong> kcal
        </span>
        <span>
          <strong>{fmt(meal.totals.protein)} g</strong> protein
        </span>
        <span>
          <strong>{fmt(meal.totals.carbs)} g</strong> carbs
        </span>
        <span>
          <strong>{fmt(meal.totals.fat)} g</strong> fat
        </span>
      </div>
    </div>
  )
}

// Food search with suggestions, a servings box and an Add button.
function AddFoodForm({ onAdd }) {
  const [query, setQuery] = useState('')
  const [foodId, setFoodId] = useState(null)
  const [servings, setServings] = useState('1')
  const [open, setOpen] = useState(false)
  const [error, setError] = useState(null)

  const search = query.trim().toLowerCase()
  const matches = search ? FOODS.filter((f) => f.name.toLowerCase().includes(search)).slice(0, 6) : []
  const food = foodId ? FOODS_BY_ID[foodId] : null

  const choose = (f) => {
    setFoodId(f.id)
    setQuery(f.name)
    setOpen(false)
    setError(null)
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    const chosen = food ?? (matches.length === 1 ? matches[0] : null)
    const amount = Number(servings)
    if (!chosen) {
      setError('Pick a food from the suggestions.')
      return
    }
    if (!(amount > 0) || amount > 20) {
      setError('Enter between 0.25 and 20 servings.')
      return
    }
    onAdd(chosen.id, amount * chosen.serving.grams)
    setQuery('')
    setFoodId(null)
    setServings('1')
    setError(null)
  }

  return (
    <Form onSubmit={handleSubmit} noValidate>
      <Row className="g-2 align-items-end">
        <Col sm={7} className="position-relative">
          <Form.Label htmlFor="food-search">Add a food</Form.Label>
          <Form.Control
            id="food-search"
            type="search"
            placeholder="Search, e.g. banana, rice, chicken"
            autoComplete="off"
            value={query}
            isInvalid={Boolean(error) && !food}
            onChange={(e) => {
              setQuery(e.target.value)
              setFoodId(null)
              setOpen(true)
            }}
            onFocus={() => setOpen(true)}
            onBlur={() => setOpen(false)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && open && !food && matches.length > 0) {
                e.preventDefault()
                choose(matches[0])
              }
              if (e.key === 'Escape') setOpen(false)
            }}
          />
          {open && matches.length > 0 && (
            <ListGroup className="suggestions shadow">
              {matches.map((f) => (
                <ListGroup.Item
                  key={f.id}
                  action
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => choose(f)}
                  className="d-flex justify-content-between"
                >
                  <span>{f.name}</span>
                  <span className="text-muted small">
                    {fmt((f.kcal * f.serving.grams) / 100)} kcal / {f.serving.label}
                  </span>
                </ListGroup.Item>
              ))}
            </ListGroup>
          )}
          {open && search && matches.length === 0 && (
            <div className="suggestions suggestions-empty shadow">No foods match “{query}”.</div>
          )}
        </Col>
        <Col xs={7} sm={3}>
          <Form.Label htmlFor="servings">Servings</Form.Label>
          <Form.Control
            id="servings"
            type="number"
            min={0.25}
            max={20}
            step={0.25}
            value={servings}
            onChange={(e) => setServings(e.target.value)}
          />
        </Col>
        <Col xs={5} sm={2}>
          <Button type="submit" variant="success" className="w-100">
            Add
          </Button>
        </Col>
      </Row>
      {error && <div className="text-danger small mt-1">{error}</div>}
      {food && !error && (
        <div className="text-muted small mt-1">
          1 serving = {food.serving.label} ({food.serving.grams} g),{' '}
          {fmt((food.kcal * food.serving.grams) / 100)} kcal
        </div>
      )}
    </Form>
  )
}

// One labeled progress bar, e.g. "Protein 80 / 120 g".
function MacroBar({ label, unit, current, target, kind }) {
  const percent = target > 0 ? (current / target) * 100 : 0
  const over = current - target
  return (
    <div className="mb-3">
      <div className="d-flex justify-content-between small mb-1">
        <span className="fw-semibold">{label}</span>
        <span>
          {fmt(current)} / {fmt(target)} {unit}
          {over > 0 && (
            <span className="text-danger fw-semibold">
              {' '}
              (+{fmt(over)} over)
            </span>
          )}
        </span>
      </div>
      <ProgressBar
        now={Math.min(percent, 100)}
        className={`macro-bar macro-bar-${kind} ${over > 0 ? 'macro-bar-over' : ''}`}
        aria-label={`${label}: ${fmt(current)} of ${fmt(target)} ${unit}`}
      />
    </div>
  )
}

export default PlanPage