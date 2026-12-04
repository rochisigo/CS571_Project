import { useState } from 'react'
import Alert from 'react-bootstrap/Alert'
import Badge from 'react-bootstrap/Badge'
import Button from 'react-bootstrap/Button'
import Card from 'react-bootstrap/Card'
import Col from 'react-bootstrap/Col'
import Container from 'react-bootstrap/Container'
import Form from 'react-bootstrap/Form'
import ListGroup from 'react-bootstrap/ListGroup'
import Modal from 'react-bootstrap/Modal'
import ProgressBar from 'react-bootstrap/ProgressBar'
import Row from 'react-bootstrap/Row'
import { Link } from 'react-router-dom'
import { FOODS_BY_ID } from '../data/foods'
import { buildMealPlan, describeIngredient, formatAmount, nutritionFor, totalNutrition } from '../utils/mealPlan'
import { searchFoodApi, testFoodApi } from '../utils/foodApi'
import { loadProfile, loadTodayLog, saveTodayLog } from '../utils/storage'

const fmt = (n) => Math.round(n).toLocaleString()

function toSearchResult(food) {
  const foodId = `usda-${food.fdcId}`
  let quantityUnit = 'g'
  let nutritionScale = 1

  if (/branded/i.test(food.dataType ?? '')) {
    const servingSize = Number(food.servingSize)
    const servingUnit = food.servingSizeUnit?.trim().toLowerCase()
    if (!Number.isFinite(servingSize) || servingSize <= 0) return null

    if (['g', 'gram', 'grams'].includes(servingUnit)) {
      nutritionScale = 100 / servingSize
    } else if (['ml', 'milliliter', 'milliliters'].includes(servingUnit)) {
      quantityUnit = 'mL'
      nutritionScale = 100 / servingSize
    } else if (['oz', 'ounce', 'ounces'].includes(servingUnit)) {
      nutritionScale = 100 / (servingSize * 28.3495)
    } else if (['fl oz', 'fluid ounce', 'fluid ounces'].includes(servingUnit)) {
      quantityUnit = 'mL'
      nutritionScale = 100 / (servingSize * 29.5735)
    } else {
      return null
    }
  }

  const nutrientValue = (number, name) => {
    const nutrient = food.foodNutrients?.find(
      (item) => String(item.nutrientNumber) === number || item.nutrientName === name,
    )
    return Number(nutrient?.value ?? 0) * nutritionScale
  }

  return {
    foodId,
    food: {
      id: foodId,
      name: food.description,
      kcal: nutrientValue('1008', 'Energy'),
      protein: nutrientValue('1003', 'Protein'),
      carbs: nutrientValue('1005', 'Carbohydrate, by difference'),
      fat: nutrientValue('1004', 'Total lipid (fat)'),
      quantityUnit,
    },
  }
}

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
                <AddFoodForm onAdd={addToLog} />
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
                          <div className="fw-semibold">{(item.food ?? FOODS_BY_ID[item.foodId]).name}</div>
                          <div className="text-muted small">
                            {formatAmount(item.food ?? item.foodId, item.grams)}
                          </div>
                        </div>
                        <div className="text-end small">
                          <div className="fw-semibold">
                            {fmt(nutritionFor(item.food ?? item.foodId, item.grams).kcal)} kcal
                          </div>
                        </div>
                        <Button
                          variant="outline-danger"
                          size="sm"
                          className="remove-btn"
                          aria-label={`Remove ${(item.food ?? FOODS_BY_ID[item.foodId]).name}`}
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

// Food search results are added to the log only after selection in the modal.
function AddFoodForm({ onAdd }) {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState([])
  const [selected, setSelected] = useState({})
  const [quantities, setQuantities] = useState({})
  const [showResults, setShowResults] = useState(false)
  const [error, setError] = useState(null)
  const [isSearching, setIsSearching] = useState(false)

  const handleSearch = async (e) => {
    e.preventDefault()
    const search = query.trim()
    if (!search) return

    setShowResults(true)
    setIsSearching(true)
    setResults([])
    setSelected({})
    setQuantities({})
    setError(null)
    try {
      const matches = (await searchFoodApi(search)).map(toSearchResult).filter(Boolean)
      setResults(matches)
      setQuantities(Object.fromEntries(matches.map(({ foodId }) => [foodId, '100'])))
    } catch (searchError) {
      setError(searchError instanceof Error ? searchError.message : 'Food search failed.')
    } finally {
      setIsSearching(false)
    }
  }

  const handleAdd = () => {
    const selectedIds = Object.keys(selected).filter((foodId) => selected[foodId])
    const items = selectedIds.map((foodId) => ({
      ...results.find((result) => result.foodId === foodId),
      grams: Number(quantities[foodId]),
    }))
    if (items.length === 0) {
      setError('Select at least one food to add.')
      return
    }

    if (items.some((item) => !Number.isFinite(item.grams) || item.grams <= 0)) {
      setError('Enter a quantity greater than 0 g for each selected food.')
      return
    }

    onAdd(items)
    setQuery('')
    setResults([])
    setSelected({})
    setQuantities({})
    setError(null)
    setShowResults(false)
  }

  return (
    <>
      <Form onSubmit={handleSearch}>
        <Row className="g-2 align-items-end">
          <Col sm={9}>
            <Form.Label htmlFor="food-search">Add a food</Form.Label>
            <Form.Control
              id="food-search"
              type="search"
              placeholder="Search, e.g. banana, rice, chicken"
              autoComplete="off"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </Col>
          <Col sm={3}>
            <Button type="submit" variant="success" className="w-100" disabled={!query.trim() || isSearching}>
              {isSearching ? 'Searching…' : 'Search'}
            </Button>
          </Col>
        </Row>
      </Form>

      <Modal show={showResults} onHide={() => setShowResults(false)} size="lg" centered>
        <Modal.Header closeButton>
          <Modal.Title>Search results</Modal.Title>
        </Modal.Header>
        <Modal.Body className="food-search-results">
          {isSearching ? (
            <p className="text-muted mb-0" role="status">
              Searching the food database…
            </p>
          ) : error && results.length === 0 ? null : results.length === 0 ? (
            <p className="text-muted mb-0">No compatible foods match “{query}”. Try another search.</p>
          ) : (
            <Row className="g-3">
              {results.map(({ foodId, food }) => {
                const isSelected = Boolean(selected[foodId])
                return (
                  <Col key={foodId} md={6}>
                    <Card className={`food-result-card h-100 ${isSelected ? 'food-result-selected' : ''}`}>
                      <Card.Body>
                        <Form.Check
                          id={`food-result-${foodId}`}
                          type="checkbox"
                          checked={isSelected}
                          label={food.name}
                          onChange={(e) => {
                            setSelected({ ...selected, [foodId]: e.target.checked })
                            setError(null)
                          }}
                        />
                        <div className="text-muted small mt-1 mb-3">
                          {fmt(food.kcal)} kcal per 100 {food.quantityUnit}
                        </div>
                        <Form.Label htmlFor={`food-quantity-${foodId}`}>Quantity ({food.quantityUnit})</Form.Label>
                        <Form.Control
                          id={`food-quantity-${foodId}`}
                          type="number"
                          min="1"
                          step="1"
                          value={quantities[foodId] ?? '100'}
                          onChange={(e) => {
                            setQuantities({ ...quantities, [foodId]: e.target.value })
                            setSelected({ ...selected, [foodId]: true })
                            setError(null)
                          }}
                        />
                      </Card.Body>
                    </Card>
                  </Col>
                )
              })}
            </Row>
          )}
          {error && <div className="text-danger small mt-3" role="alert">{error}</div>}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="outline-secondary" onClick={() => setShowResults(false)}>
            Cancel
          </Button>
          <Button variant="success" onClick={handleAdd} disabled={results.length === 0}>
            Add
          </Button>
        </Modal.Footer>
      </Modal>
    </>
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