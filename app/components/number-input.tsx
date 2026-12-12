'use client';
import {useEffect,useState,type ComponentProps} from 'react';
import {Input} from '@/components/ui/input';
type Props=Omit<ComponentProps<'input'>,'value'|'defaultValue'|'onChange'|'type'> & {value:number;onValueChange:(value:number)=>void};
/** Keep the editing buffer separate so deleting a number does not reinsert zero. */
export function NumberInput({value,onValueChange,...props}:Props){
 const [text,setText]=useState(()=>value===0?'':String(value));
 useEffect(()=>{setText(current=>Number(current)===value?current:value===0?'':String(value))},[value]);
 return <Input {...props} type="number" inputMode="numeric" placeholder={props.placeholder??'0'} value={text} onChange={event=>{
  const raw=event.target.value.replace(/^0+(?=\d)/,'');
  setText(raw);onValueChange(raw===''?0:Number(raw));
 }}/>;
}
