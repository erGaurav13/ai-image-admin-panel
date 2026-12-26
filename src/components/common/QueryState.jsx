import {Alert,Button,LinearProgress} from '@mui/material';import {errorText} from '../../api/baseApi';
export default function QueryState({query}){if(query.isLoading)return <LinearProgress/>;if(query.isError)return <Alert severity="error" action={<Button onClick={query.refetch}>Retry</Button>}>{errorText(query.error)}</Alert>;return null;}
