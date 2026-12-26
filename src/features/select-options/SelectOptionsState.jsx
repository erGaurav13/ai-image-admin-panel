import {Alert,Button,LinearProgress} from '@mui/material';
import {errorText} from '../../api/baseApi';
export default function SelectOptionsState({query}){
  if(query.isError)return <Alert severity="warning" action={<Button type="button" onClick={()=>query.refetch()}>Retry</Button>}>Could not refresh creative presets: {errorText(query.error)}. Existing and custom values are preserved.</Alert>;
  if(query.isLoading)return <LinearProgress aria-label="Loading creative presets"/>;
  return null;
}
