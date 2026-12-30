import {createTheme} from '@mui/material/styles';

// Posiv Darkroom Editorial Studio — tokens from the supplied design system.
// Legacy brand keys remain available to feature modules.
export const brand={
 base:'#0A0A0A',deep:'#141413',sidebar:'#0F0F0E',surface:'#141413',surface2:'#1C1C1A',surface3:'#252522',
 primary:'#FAF9F6',bright:'#FAF9F6',accent:'#C4452B',accentHover:'#AA361E',accentTint:'#291512',
 ink:'#FAF9F6',muted:'#A8A6A0',outline:'#474642',hairline:'#2A2A27',gradient:'#141413',
 success:'#4F9E68',warning:'#D99B38',error:'#D95555'
};
const display='"Instrument Serif", Georgia, serif',deck='"Cormorant Garamond", Georgia, serif',ui='Inter, system-ui, sans-serif';
const head=(fontSize,lineHeight)=>({fontFamily:display,fontSize,lineHeight,fontWeight:400,letterSpacing:'-.25px'});
const focus={'&:focus-visible':{outline:'1px solid #FAF9F6',outlineOffset:3}};
export default createTheme({
 palette:{mode:'dark',primary:{main:brand.primary,light:brand.bright,dark:'#A8A6A0',contrastText:brand.base},secondary:{main:brand.accent,light:'#E88F7C',dark:brand.accentHover,contrastText:brand.ink},background:{default:brand.base,paper:brand.surface},text:{primary:brand.ink,secondary:brand.muted,disabled:'#777670'},divider:brand.hairline,success:{main:brand.success,contrastText:brand.base},error:{main:brand.error,contrastText:brand.base},warning:{main:brand.warning,contrastText:brand.base},info:{main:'#A8A6A0',contrastText:brand.base},action:{hover:'#1C1C1A',selected:'#252522',disabledBackground:'#252522',disabled:'#777670'}},
 shape:{borderRadius:2},spacing:8,
 typography:{fontFamily:ui,fontSize:13,h1:head('48px','52px'),h2:head('36px','40px'),h3:head('32px','36px'),h4:head('36px','40px'),h5:head('28px','32px'),h6:head('22px','28px'),subtitle1:{fontSize:15,fontWeight:500},subtitle2:{fontSize:13,fontWeight:600},body1:{fontSize:14,lineHeight:1.5},body2:{fontSize:13,lineHeight:1.5},caption:{fontSize:12,lineHeight:1.45},overline:{fontSize:11,fontWeight:600,letterSpacing:'1.2px',lineHeight:1.7},button:{fontSize:13,fontWeight:500,textTransform:'none',letterSpacing:'.1px'}},
 components:{
 MuiCssBaseline:{styleOverrides:{html:{colorScheme:'dark'},body:{fontVariantNumeric:'tabular-nums',fontFeatureSettings:'"tnum"',scrollbarColor:'#474642 #0F0F0E'},'*':{boxSizing:'border-box'},'::selection':{background:'#C4452B',color:'#FAF9F6'},a:{color:'inherit'},'img':{maxWidth:'100%'},'pre':{fontSize:12,lineHeight:1.6},'@media (prefers-reduced-motion: reduce)':{'*':{transitionDuration:'0ms !important',animationDuration:'0ms !important'}}}},
 MuiPaper:{defaultProps:{elevation:0},styleOverrides:{root:{backgroundImage:'none',boxShadow:'none'},rounded:{borderRadius:2},outlined:{borderColor:brand.hairline}}},
 MuiCard:{defaultProps:{variant:'outlined'},styleOverrides:{root:{backgroundColor:brand.surface,borderRadius:2,boxShadow:'none'}}},
 MuiCardContent:{styleOverrides:{root:{padding:20,'&:last-child':{paddingBottom:20}}}},
 MuiAppBar:{styleOverrides:{root:{background:brand.base,backgroundImage:'none',boxShadow:'none'}}},
 MuiToolbar:{styleOverrides:{root:{minHeight:'60px !important'}}},
 MuiButton:{defaultProps:{disableElevation:true},styleOverrides:{root:{minHeight:40,borderRadius:2,transition:'background-color 100ms ease-out, border-color 100ms ease-out',...focus},sizeSmall:{minHeight:32},containedPrimary:{background:brand.ink,color:brand.base,'&:hover':{background:'#DAD8D2'}},containedSecondary:{background:brand.accentHover,color:brand.ink,'&:hover':{background:brand.accent}},outlined:{borderColor:brand.outline,'&:hover':{borderColor:brand.ink,background:brand.surface2}},text:{'&:hover':{background:brand.surface2}}}},
 MuiIconButton:{styleOverrides:{root:{borderRadius:2,...focus}}},
 MuiTextField:{defaultProps:{size:'small',fullWidth:true,variant:'outlined'}},
 MuiOutlinedInput:{styleOverrides:{root:{background:brand.base,borderRadius:2,minHeight:40,'& .MuiOutlinedInput-notchedOutline':{borderColor:brand.outline},'&:hover .MuiOutlinedInput-notchedOutline':{borderColor:brand.muted},'&.Mui-focused .MuiOutlinedInput-notchedOutline':{borderColor:brand.ink,borderWidth:1}},input:{fontSize:13}}},
 MuiInputLabel:{styleOverrides:{root:{fontSize:13}}},
 MuiFormHelperText:{styleOverrides:{root:{marginLeft:0}}},
 MuiChip:{styleOverrides:{root:{borderRadius:2,fontSize:11,fontWeight:500,letterSpacing:'.2px'},filledDefault:{background:brand.surface3},outlined:{borderColor:brand.outline}}},
 MuiTable:{defaultProps:{size:'small'}},MuiTableCell:{styleOverrides:{root:{borderBottom:'1px solid #2A2A27',padding:'12px 16px',fontSize:13,verticalAlign:'middle'},head:{background:brand.sidebar,color:brand.muted,fontSize:11,fontWeight:600,letterSpacing:'.8px',textTransform:'uppercase'},sizeSmall:{padding:'10px 12px'}}},
 MuiTableRow:{styleOverrides:{root:{'&.MuiTableRow-hover:hover':{background:brand.surface2},'&.Mui-selected':{background:brand.surface3}}}},
 MuiDialog:{styleOverrides:{paper:{border:'1px solid #474642',borderRadius:4,background:brand.surface,backgroundImage:'none'}}},
 MuiDialogTitle:{styleOverrides:{root:{fontFamily:display,fontSize:28,fontWeight:400,borderBottom:'1px solid #2A2A27'}}},
 MuiDialogActions:{styleOverrides:{root:{borderTop:'1px solid #2A2A27',padding:16}}},
 MuiDrawer:{styleOverrides:{paper:{background:brand.sidebar,backgroundImage:'none',borderRadius:0}}},
 MuiMenu:{styleOverrides:{paper:{border:'1px solid #474642',background:brand.surface2}}},
 MuiListItemButton:{styleOverrides:{root:{borderRadius:0,...focus}}},
 MuiTabs:{styleOverrides:{indicator:{height:2,background:brand.accent},root:{borderBottom:'1px solid #2A2A27'}}},
 MuiTab:{styleOverrides:{root:{minHeight:44,textTransform:'none',fontWeight:500,color:brand.muted,'&.Mui-selected':{color:brand.ink}}}},
 MuiToggleButton:{styleOverrides:{root:{borderRadius:2,textTransform:'none',borderColor:brand.outline,'&.Mui-selected':{background:brand.surface3,color:brand.ink,borderBottom:'2px solid #C4452B'}}}},
 MuiSwitch:{styleOverrides:{track:{borderRadius:2},thumb:{borderRadius:2}}},
 MuiCheckbox:{styleOverrides:{root:{borderRadius:2}}},
 MuiAccordion:{styleOverrides:{root:{borderRadius:'2px !important',boxShadow:'none',background:brand.surface}}},
 MuiAlert:{defaultProps:{variant:'outlined'},styleOverrides:{root:{borderRadius:2,fontSize:13},outlinedInfo:{background:brand.surface2,borderColor:brand.hairline,color:brand.ink},outlinedSuccess:{background:'#112217',borderColor:'#345A3E'},outlinedWarning:{background:'#261C0D',borderColor:'#66491D'},outlinedError:{background:'#261212',borderColor:'#663030'}}},
 MuiPaginationItem:{styleOverrides:{root:{borderRadius:2}}},
 MuiLinearProgress:{styleOverrides:{root:{height:3,background:brand.surface3},bar:{background:brand.accent}}},
 MuiTooltip:{styleOverrides:{tooltip:{background:brand.surface3,color:brand.ink,border:'1px solid #474642',borderRadius:2}}}
 }
});
export const editorialDeck=deck;
