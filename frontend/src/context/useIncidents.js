import { useContext } from 'react'
import { IncidentContext } from './incidentContextObject'

export function useIncidents() {
  return useContext(IncidentContext)
}
