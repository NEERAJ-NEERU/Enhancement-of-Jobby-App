import React, {Component, useState, useEffect} from 'react'
import {
  Switch,
  Route,
  Redirect,
  Link,
  withRouter,
  useParams,
} from 'react-router-dom'
import Cookies from 'js-cookie'
import './App.css'

// These are the lists used in the application. You can move them to any component needed.
const employmentTypesList = [
  {
    label: 'Full Time',
    employmentTypeId: 'FULLTIME',
  },
  {
    label: 'Part Time',
    employmentTypeId: 'PARTTIME',
  },
  {
    label: 'Freelance',
    employmentTypeId: 'FREELANCE',
  },
  {
    label: 'Internship',
    employmentTypeId: 'INTERNSHIP',
  },
]

const salaryRangesList = [
  {
    salaryRangeId: '1000000',
    label: '10 LPA and above',
  },
  {
    salaryRangeId: '2000000',
    label: '20 LPA and above',
  },
  {
    salaryRangeId: '3000000',
    label: '30 LPA and above',
  },
  {
    salaryRangeId: '4000000',
    label: '40 LPA and above',
  },
]

// Replace your code here
const Header = withRouter(({history}) => (
  <nav>
    <Link to="/" aria-label="website logo">
      <img
        src="https://assets.ccbp.in/frontend/react-js/logo-img.png"
        alt="website logo"
      />
    </Link>
    <ul>
      <li>
        <Link to="/">Home</Link>
      </li>
      <li>
        <Link to="/jobs">Jobs</Link>
      </li>
      <li>
        <button
          type="button"
          onClick={() => {
            Cookies.remove('jwt_token')
            history.replace('/login')
          }}
        >
          Logout
        </button>
      </li>
    </ul>
  </nav>
))
const ProtectedRoute = ({component: Component, ...rest}) => {
  const jwtToken = Cookies.get('jwt_token')
  return (
    <Route
      {...rest}
      render={props =>
        jwtToken ? <Component {...props} /> : <Redirect to="/login" />
      }
    />
  )
}

//login
class Login extends Component {
  state = {username: '', password: '', error: ''}

  onChangeUsername = e => this.setState({username: e.target.value})
  onChangePassword = e => this.setState({password: e.target.value})

  onSubmit = async e => {
    e.preventDefault()
    const {username, password} = this.state
    const options = {
      method: 'POST',
      body: JSON.stringify({username, password}),
    }
    try {
      const response = await fetch('https://apis.ccbp.in/login', options)
      const data = await response.json()
      if (response.ok) {
        Cookies.set('jwt_token', data.jwt_token, {expires: 30})
        this.props.history.replace('/')
      } else {
        this.setState({error: data.error_msg})
      }
    } catch {
      this.setState({error: 'Something went wrong'})
    }
  }
  render() {
    if (Cookies.get('jwt_token')) return
    ;<Redirect to="/" />

    const {username, password, error} = this.state
    return (
      <div>
        <form onSubmit={this.onSubmit}>
          <img
            src="https://assets.ccbp.in/frontend/react-js/logo-img.png"
            alt="website logo"
          />

          <label htmlFor="username">USERNAME</label>
          <input
            id="username"
            type="text"
            value={username}
            onChange={this.onChangeUsername}
          />

          <label htmlFor="password">PASSWORD</label>
          <input
            id="password"
            type="password"
            value={password}
            onChange={this.onChangePassword}
          />

          <button type="submit">Login</button>
          {error && <p>{error}</p>}
        </form>
      </div>
    )
  }
}

//home
const Home = () => (
  <div>
    <Header />
    <main>
      <h1>Find The Job That Fits Your Life</h1>
      <p>
        Millions of people are searching for jobs, salary information, company
        reviews. Find the job that fits your abilities and potential.
      </p>
      <Link to="/jobs">
        <button type="button">Find Jobs</button>
      </Link>
    </main>
  </div>
)

const JobItemDetails = () => {
  const {id} = useParams()
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)

  const fetchData = async () => {
    setLoading(true)
    setError(false)
    const token = Cookies.get('jwt_token')
    try {
      const response = await fetch(`https://apis.ccbp.in/jobs/${id}`, {
        headers: {Authorization: `Bearer ${token}`},
      })
      if (!response.ok) throw new Error()
      const result = await response.json()
      setData(result)
    } catch {
      setError(true)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
  }, [id])

  if (loading)
    return (
      <div className="loader-container" data-testid="loader">
        Loading...
      </div>
    )

  if (error)
    return (
      <div>
        <img
          alt="failure view"
          src="https://assets.ccbp.in/frontend/react-js/failure-img.png"
        />
        <h1>Oops! Something Went Wrong</h1>
        <p>We cannot seem to find the page you are looking for</p>
        <button type="button" onClick={fetchData}>
          Retry
        </button>
      </div>
    )

  const {job_details, similar_jobs} = data
  return (
    <div>
      <Header />
      <img src={job_details.company_logo_url} alt="job details company logo" />

      <h1>{job_details.title}</h1>
      <p>{job_details.rating}</p>
      <p>{job_details.location}</p>
      <p>{job_details.employment_type}</p>
      <p>{job_details.package_per_annum}</p>
      <h1>Description</h1>
      <h1>Description</h1>
      <h1>Description</h1>
      <h1>Description</h1>
      <p>{job_details.job_description}</p>
      <a
        href={job_details.company_website_url}
        target="_blank"
        rel="noopener noreferrer"
      >
        Visit
      </a>
      <h1>Skills</h1>
      <ul>
        {job_details.skills.map(skill => (
          <li key={skill.name}>
            <img src={skill.image_url} alt={skill.name} />
            <p>{skill.name}</p>
          </li>
        ))}
      </ul>
      <h1>Life at Company</h1>
      <p>{job_details.life_at_company.description}</p>
      <img src={job_details.life_at_company.image_url} alt="life at company" />
      <h1>Similar Jobs</h1>
      <ul>
        {similar_jobs.map(job => (
          <li key={job.id}>
            <img src={job.company_logo_url} alt="similar job company logo" />
            <h2>{job.title}</h2>
            <p>{job.rating}</p>
            <p>{job.location}</p>
            <p>{job.employment_type}</p>
            <p>{job.job_description}</p>
          </li>
        ))}
      </ul>
    </div>
  )
}

const Jobs = () => {
  const [profile, setProfile] = useState(null)
  const [jobs, setJobs] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)
  const [employmentTypes, setEmploymentTypes] = useState([])
  const [salaryRange, setSalaryRange] = useState('')
  const [searchInput, setSearchInput] = useState('')

  const fetchProfile = async () => {
    const token = Cookies.get('jwt_token')
    const res = await fetch('https://apis.ccbp.in/profile', {
      headers: {Authorization: `Bearer ${token}`},
    })

    if (res.ok) return await res.json()
    throw new Error('Profile fetch failed')
  }
  const fetchJobs = async () => {
    setLoading(true)
    setError(false)
    const token = Cookies.get('jwt_token')
    const employmentParam = employmentTypes.join(',')
    const jobsUrl = `https://apis.ccbp.in/jobs?employment_type=${employmentParam}
        &minimum_package=${salaryRange}&search=${searchInput}`
    try {
      const profileResponse = await fetchProfile()

      setProfile(profileResponse.profile_details)
      const res = await fetch(jobsUrl, {
        headers: {Authorization: `Bearer ${token}`},
      })
      if (!res.ok) throw new Error()
      const data = await res.json()
      setJobs(data.jobs)
    } catch {
      setError(true)
    } finally {
      setLoading(false)
    }
  }
  useEffect(() => {
    fetchJobs()
  }, [employmentTypes, salaryRange])

  const toggleEmploymentType = id => {
    if (employmentTypes.includes(id)) {
      setEmploymentTypes(employmentTypes.filter(e => e !== id))
    } else {
      setEmploymentTypes([...employmentTypes, id])
    }
  }
  const onSearchChange = e => setSearchInput(e.target.value)
  const onSearchClick = () => fetchJobs()

  if (loading)
    return (
      <div className="loader-container" data-testid="loader">
        Loading...
      </div>
    )
  if (error)
    return (
      <div>
        <img
          alt="failure view"
          src="https://assets.ccbp.in/frontend/react-js/failure-img.png"
        />
        <h1>Oops! Something Went Wrong</h1>
        <p>We cannot seem to find the page you are looking for</p>
        <button type="button" onClick={fetchJobs}>
          Retry
        </button>
      </div>
    )
  return (
    <div>
      <Header />

      <ul>
        <li>
          <img alt="profile" src={profile.profile_image_url} />
        </li>
        <li>
          <h1>{profile.name}</h1>
        </li>
        <li>
          <p>{profile.short_bio}</p>
        </li>
      </ul>

      <h1>Type of Employment</h1>
      <ul>
        {employmentTypesList.map(item => (
          <li key={item.employmentTypeId}>
            <input
              type="checkbox"
              role="checkbox"
              id={item.employmentTypeId}
              checked={employmentTypes.includes(item.employmentTypeId)}
              onChange={() => toggleEmploymentType(item.employmentTypeId)}
            />
            <label htmlFor={item.employmentTypeId}>{item.label}</label>
          </li>
        ))}
      </ul>

      <h1>Salary Range</h1>
      <ul>
        {salaryRangesList.map(item => (
          <li key={item.salaryRangeId}>
            <input
              type="radio"
              role="radio"
              name="salary"
              id={item.salaryRangeId}
              checked={salaryRange === item.salaryRangeId}
              onChange={() => setSalaryRange(item.salaryRangeId)}
            />
            <label htmlFor={item.salaryRangeId}>{item.label}</label>
          </li>
        ))}
      </ul>

      <input
        type="search"
        role="searchbox"
        value={searchInput}
        aria-label="search"
        onChange={onSearchChange}
      />
      <button type="button" data-testid="searchButton" onClick={onSearchClick}>
        Search
      </button>

      <ul>
        {jobs.length === 0 ? (
          <li>
            <img
              alt="no jobs"
              src="https://assets.ccbp.in/frontend/react-js/no-jobs-img.png"
            />
            <h1>No Jobs Found</h1>
            <p>We could not find any jobs. Try other filters</p>
          </li>
        ) : (
          jobs.map(job => (
            <li key={job.id}>
              <Link to={`/jobs/${job.id}`}>
                <img src={job.company_logo_url} alt="company logo" />
                <h1>{job.title}</h1>
                <p>{job.rating}</p>
                <p>{job.location}</p>
                <p>{job.employment_type}</p>
                <p>{job.package_per_annum}</p>
                <h1>Description</h1>
                <p>{job.job_description}</p>
              </Link>
            </li>
          ))
        )}
      </ul>
    </div>
  )
}

//notfound component
const NotFound = () => (
  <div>
    <img
      src="https://assets.ccbp.in/frontend/react-js/jobby-app-not-found-img.png"
      alt="not found"
    />
    <h1>Page Not Found</h1>
    <p>We are sorry, the page you requested could not be found</p>
  </div>
)

const App = () => (
  <Switch>
    <Route exact path="/login" component={Login} />
    <ProtectedRoute exact path="/" component={Home} />
    <ProtectedRoute exact path="/jobs" component={Jobs} />
    <ProtectedRoute exact path="/jobs/:id" component={JobItemDetails} />
    <Route exact path="/not-found" component={NotFound} />
    <Redirect to="/not-found" />
  </Switch>
)

export default App
